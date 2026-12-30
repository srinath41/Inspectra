import unittest
from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient

import main


class AiServiceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.orig_client = main.llm_client
        cls.orig_provider = main.ACTIVE_PROVIDER
        cls.orig_model = main.ACTIVE_MODEL
        cls.orig_chroma = main.chroma_collection
        main.llm_client = None
        main.ACTIVE_PROVIDER = "fallback"
        main.ACTIVE_MODEL = "rule-based"
        main.chroma_collection = None
        cls.client = TestClient(main.app)

    @classmethod
    def tearDownClass(cls):
        main.llm_client = cls.orig_client
        main.ACTIVE_PROVIDER = cls.orig_provider
        main.ACTIVE_MODEL = cls.orig_model
        main.chroma_collection = cls.orig_chroma

    def test_health_reports_provider_and_retrieval_mode(self):
        res = self.client.get("/health")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["status"], "ok")
        self.assertEqual(data["version"], "3.1.0")
        self.assertEqual(data["similar_bugs_mode"], "in-memory")
        self.assertIn("provider", data)
        self.assertIn("model", data)

    def test_extract_json_handles_fenced_and_prefixed_json(self):
        raw = 'Here is the review:\n```json\n{"score": 88, "bugs": []}\n```\nDone.'
        parsed = main._extract_json_object(raw)
        self.assertIsNotNone(parsed)
        self.assertEqual(parsed["score"], 88)

    def test_analyze_offline_returns_structured_findings_and_metadata(self):
        code = "var x = 1;\nif (x == '1') {\n  eval('1+1');\n  console.log(x.length);\n}\n//5\n//6\n"
        res = self.client.post(
            "/analyze",
            json={"code": code, "language": "javascript", "context": {"fileName": "app.js"}},
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["isFallback"])
        self.assertEqual(data["provider"], "fallback")
        self.assertTrue(any(b["category"] == "security" for b in data["bugs"]))
        for b in data["bugs"]:
            self.assertIn("title", b)
            self.assertIn("severity", b)
            self.assertIn("category", b)
            self.assertEqual(b["fileName"], "app.js")
            self.assertIn("impact", b)
            self.assertIn("suggestion", b)

    def test_analyze_python_sql_injection_and_mutable_default(self):
        code = "def get(u, cache=[]):\n    cursor.execute(f'SELECT * FROM users WHERE name={u}')\n"
        res = self.client.post("/analyze", json={"code": code, "language": "python"})
        self.assertEqual(res.status_code, 200)
        titles = " ".join(b["title"].lower() for b in res.json()["bugs"])
        self.assertIn("sql injection", titles)
        self.assertIn("mutable default", titles)

    def test_analyze_with_mocked_nvidia_provider_exposes_real_metadata(self):
        fake_msg = MagicMock()
        fake_msg.content = (
            '```json\n'
            '{"score": 62, "explanation": "Found SQL injection.", '
            '"bugs": [{"title": "SQL Injection", "text": "Unsanitized query", "severity": "critical", '
            '"category": "security", "line": 1, "confidence": 96, "explanation": "Direct interpolation", '
            '"impact": "DB compromise", "suggestion": "Use params", "correctedCode": "db.query(sql, [id])"}], '
            '"optimizations": []}\n```'
        )
        fake_resp = MagicMock()
        fake_resp.choices = [MagicMock(message=fake_msg)]
        fake_client = MagicMock()
        fake_client.chat.completions.create.return_value = fake_resp

        with patch.object(main, "llm_client", fake_client), \
             patch.object(main, "ACTIVE_PROVIDER", "nvidia"), \
             patch.object(main, "ACTIVE_MODEL", "qwen/qwen2.5-coder-32b-instruct"):
            res = self.client.post("/analyze", json={"code": "db.query('SELECT ' + id)", "language": "javascript"})

        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertFalse(data["isFallback"])
        self.assertEqual(data["provider"], "nvidia")
        self.assertEqual(data["model"], "qwen/qwen2.5-coder-32b-instruct")
        self.assertEqual(data["score"], 62)
        self.assertEqual(data["bugs"][0]["correctedCode"], "db.query(sql, [id])")

    def test_retry_recovers_from_transient_rate_limit(self):
        class FakeRateLimitError(Exception):
            status_code = 429

        fake_msg = MagicMock(content='{"ok": true}')
        fake_resp = MagicMock(choices=[MagicMock(message=fake_msg)])
        fake_client = MagicMock()
        fake_client.chat.completions.create.side_effect = [FakeRateLimitError("429"), fake_resp]

        with patch.object(main, "llm_client", fake_client), \
             patch.object(main, "ACTIVE_PROVIDER", "nvidia"), \
             patch.object(main, "ACTIVE_MODEL", "qwen/qwen2.5-coder-32b-instruct"), \
             patch("main.time.sleep", return_value=None):
            content, err = main._call_llm_with_retry([{"role": "user", "content": "hi"}], expect_json=True)

        self.assertIsNone(err)
        self.assertIn("ok", content)
        self.assertEqual(fake_client.chat.completions.create.call_count, 2)

    def test_debug_autofix_similar_chat_offline(self):
        dbg = self.client.post(
            "/debug",
            json={"code": "console.log(foo)", "language": "javascript", "stackTrace": "ReferenceError: foo is not defined"},
        )
        self.assertEqual(dbg.status_code, 200)
        self.assertTrue(dbg.json()["isFallback"])
        self.assertIn("foo", dbg.json()["rootCause"])

        fix = self.client.post(
            "/autofix",
            json={"code": "var a = 1;\nif (a == 2) {}\n", "language": "javascript", "issue": "Line 2: Use strict equality (===)"},
        )
        self.assertEqual(fix.status_code, 200)
        self.assertIn("a === 2", fix.json()["full_code"])
        self.assertTrue(fix.json()["isFallback"])

        sim = self.client.post(
            "/similar-bugs",
            json={"errorMessage": "System.NullReferenceException: Object reference not set", "stackTrace": "", "code": "x.Y"},
        )
        self.assertEqual(sim.status_code, 200)
        sim_data = sim.json()
        self.assertEqual(sim_data["retrievalMode"], "in-memory")
        self.assertTrue(sim_data["isFallback"])
        self.assertEqual(sim_data["matches"][0]["bugId"], "BUG-103")

        chat = self.client.post(
            "/chat",
            json={"messages": [{"role": "user", "content": "Review"}], "workspaceContext": {"code": "var a = 1;", "language": "javascript", "fileName": "demo.js"}},
        )
        self.assertEqual(chat.status_code, 200)
        self.assertEqual(chat.json()["role"], "assistant")
        self.assertIn("demo.js", chat.json()["message"])


if __name__ == "__main__":
    unittest.main()
