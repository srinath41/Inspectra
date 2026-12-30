import json
import math
import os
import re
import time
from collections import Counter
from typing import Any, Dict, List, Optional, Tuple

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()

app = FastAPI(title="Inspectra AI Service", version="3.0.0")

# ─── CORS ────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5029",
        "http://localhost:5173",
        "http://localhost:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Provider Configuration (NVIDIA NIM primary, OpenAI optional) ────────────
PLACEHOLDER_VALUES = {
    "",
    "your_nvidia_api_key_here",
    "your_openai_api_key_here",
    "sk-your-key-here",
    "nvapi-your-key-here",
    "replace_me",
}

DEFAULT_NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1"
DEFAULT_NVIDIA_MODEL = "poolside/laguna-xs-2.1"
_env_fallback_list = [
    m.strip()
    for m in (os.getenv("NVIDIA_FALLBACK_MODELS") or "").split(",")
    if m.strip()
]
DEFAULT_NVIDIA_FALLBACK_MODELS = _env_fallback_list or [
    "poolside/laguna-xs-2.1",
    "nvidia/nemotron-3.5-lightning-30b-a3b",
    "thinkingmachines/inkling-2-mini",
]
DEFAULT_OPENAI_MODEL = "gpt-4o-mini"


def _clean_secret(value: Optional[str]) -> Optional[str]:
    cleaned = (value or "").strip().strip('"').strip("'")
    if cleaned.lower() in PLACEHOLDER_VALUES:
        return None
    return cleaned


AI_PROVIDER = (os.getenv("AI_PROVIDER") or "nvidia").strip().lower()
NVIDIA_API_KEY = _clean_secret(os.getenv("NVIDIA_API_KEY"))
NVIDIA_BASE_URL = (os.getenv("NVIDIA_BASE_URL") or DEFAULT_NVIDIA_BASE_URL).strip().rstrip("/")
NVIDIA_MODEL = (os.getenv("NVIDIA_MODEL") or DEFAULT_NVIDIA_MODEL).strip()

OPENAI_API_KEY = _clean_secret(os.getenv("OPENAI_API_KEY"))
OPENAI_MODEL = (os.getenv("OPENAI_MODEL") or DEFAULT_OPENAI_MODEL).strip()

AI_TIMEOUT_SECONDS = float(os.getenv("AI_TIMEOUT_SECONDS") or "25")
AI_MAX_RETRIES = max(0, int(os.getenv("AI_MAX_RETRIES") or "1"))

llm_client = None
ACTIVE_PROVIDER = "fallback"
ACTIVE_MODEL = "rule-based"
ACTIVE_BASE_URL: Optional[str] = None


def _init_llm_client() -> None:
    global llm_client, ACTIVE_PROVIDER, ACTIVE_MODEL, ACTIVE_BASE_URL
    llm_client = None
    ACTIVE_PROVIDER = "fallback"
    ACTIVE_MODEL = "rule-based"
    ACTIVE_BASE_URL = None

    try:
        import openai
    except ImportError:
        print("[AI-Service] openai SDK not installed. Using offline rule-based engine.")
        return

    if AI_PROVIDER == "nvidia" and NVIDIA_API_KEY:
        llm_client = openai.OpenAI(
            api_key=NVIDIA_API_KEY,
            base_url=NVIDIA_BASE_URL,
            timeout=AI_TIMEOUT_SECONDS,
            max_retries=0,  # Managed explicitly via _call_llm_with_retry
        )
        ACTIVE_PROVIDER = "nvidia"
        ACTIVE_MODEL = NVIDIA_MODEL
        ACTIVE_BASE_URL = NVIDIA_BASE_URL
        print(f"[AI-Service] NVIDIA NIM client initialized (model={ACTIVE_MODEL}).")
    elif AI_PROVIDER == "openai" and OPENAI_API_KEY:
        llm_client = openai.OpenAI(
            api_key=OPENAI_API_KEY,
            timeout=AI_TIMEOUT_SECONDS,
            max_retries=0,
        )
        ACTIVE_PROVIDER = "openai"
        ACTIVE_MODEL = OPENAI_MODEL
        ACTIVE_BASE_URL = "https://api.openai.com/v1"
        print(f"[AI-Service] OpenAI client initialized (model={ACTIVE_MODEL}).")
    elif NVIDIA_API_KEY:
        # Auto-select NVIDIA if key is present and provider wasn't explicitly set to fallback
        if AI_PROVIDER != "fallback":
            llm_client = openai.OpenAI(
                api_key=NVIDIA_API_KEY,
                base_url=NVIDIA_BASE_URL,
                timeout=AI_TIMEOUT_SECONDS,
                max_retries=0,
            )
            ACTIVE_PROVIDER = "nvidia"
            ACTIVE_MODEL = NVIDIA_MODEL
            ACTIVE_BASE_URL = NVIDIA_BASE_URL
            print(f"[AI-Service] NVIDIA NIM client auto-selected (model={ACTIVE_MODEL}).")
    else:
        print(
            f"[AI-Service] No valid API key configured for provider='{AI_PROVIDER}'. "
            "Using offline rule-based engine."
        )


_init_llm_client()

# ─── Shared Bug Pattern Corpus ───────────────────────────────────────────────
BUG_PATTERNS = [
    {
        "id": "id1",
        "bugId": "BUG-101",
        "document": "TypeError: Cannot read properties of undefined reading map. Trying to map over a state variable that hasn't been initialized as an array yet.",
        "solution": "Initialize state with an empty array: useState([]) or guard with items?.map(...).",
        "url": "https://react.dev/reference/react/useState",
    },
    {
        "id": "id2",
        "bugId": "BUG-102",
        "document": "React Maximum update depth exceeded. A component calls setState inside useEffect without a dependency array, causing an infinite loop.",
        "solution": "Add an appropriate dependency array (e.g., []) to useEffect.",
        "url": "https://react.dev/reference/react/useEffect",
    },
    {
        "id": "id3",
        "bugId": "BUG-103",
        "document": "System.NullReferenceException: Object reference not set to an instance of an object. Variable accessed before instantiation.",
        "solution": "Add null checks (obj?.Property) or instantiate the object before dereferencing.",
        "url": "https://learn.microsoft.com/dotnet/api/system.nullreferenceexception",
    },
    {
        "id": "id4",
        "bugId": "BUG-104",
        "document": "IndexError: list index out of range. Accessing an index larger than the array length.",
        "solution": "Validate bounds with 0 <= index < len(items) before indexing.",
        "url": "https://docs.python.org/3/tutorial/datastructures.html",
    },
    {
        "id": "id5",
        "bugId": "BUG-105",
        "document": "SyntaxError: Unexpected token '<'. Bundler or JSON parser tries to parse HTML as JavaScript due to incorrect import or error route.",
        "solution": "Check import paths and ensure API endpoints return JSON instead of HTML error pages.",
        "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Unexpected_token",
    },
    {
        "id": "id6",
        "bugId": "BUG-106",
        "document": "UnhandledPromiseRejectionWarning: Unhandled promise rejection. Missing try-catch around async await calls.",
        "solution": "Wrap async/await calls in try-catch blocks or attach .catch() handlers.",
        "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await",
    },
    {
        "id": "id7",
        "bugId": "BUG-107",
        "document": "RecursionError: maximum recursion depth exceeded. Function calling itself without a base case.",
        "solution": "Add a base case to terminate recursion or convert the algorithm to an iterative loop.",
        "url": "https://en.wikipedia.org/wiki/Recursion_(computer_science)",
    },
    {
        "id": "id8",
        "bugId": "BUG-108",
        "document": "AttributeError: NoneType object has no attribute. Calling a method on a None object.",
        "solution": "Check for None before calling methods: if obj is not None: obj.method().",
        "url": "https://docs.python.org/3/library/stdtypes.html#none",
    },
    {
        "id": "id9",
        "bugId": "BUG-109",
        "document": "KeyError: dictionary key not found. Accessing a key that doesn't exist in a Python dictionary.",
        "solution": "Use dict.get('key', default) or check 'key' in dict before access.",
        "url": "https://docs.python.org/3/library/stdtypes.html#dict.get",
    },
    {
        "id": "id10",
        "bugId": "BUG-110",
        "document": "TypeError: is not a function. Calling something that is not a function, often a variable overrides an import.",
        "solution": "Verify the import name and ensure no local variable shadows the function.",
        "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Not_a_function",
    },
    {
        "id": "id11",
        "bugId": "BUG-111",
        "document": "ReferenceError: variable is not defined. Accessing an undeclared identifier or out-of-scope variable.",
        "solution": "Declare the variable with const/let before use or check for typos/missing imports.",
        "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Not_defined",
    },
    {
        "id": "id12",
        "bugId": "BUG-112",
        "document": "ZeroDivisionError: division by zero. Dividing a number by zero without validating the denominator.",
        "solution": "Guard division with a check that the denominator is non-zero before computing.",
        "url": "https://docs.python.org/3/library/exceptions.html#ZeroDivisionError",
    },
    {
        "id": "id13",
        "bugId": "BUG-113",
        "document": "SQL Injection vulnerability: concatenating untrusted user input directly into SQL query strings.",
        "solution": "Use parameterized queries / prepared statements instead of string concatenation or f-strings.",
        "url": "https://owasp.org/www-community/attacks/SQL_Injection",
    },
    {
        "id": "id14",
        "bugId": "BUG-114",
        "document": "Hardcoded secret or API key committed directly in source code.",
        "solution": "Move credentials to environment variables or a secret manager and rotate exposed keys.",
        "url": "https://owasp.org/Top10/A07_2021-Identification_and_Authentication_Failures/",
    },
]

# ─── ChromaDB Setup (optional; degrades gracefully to in-memory matcher) ─────
chroma_collection = None
CHROMA_EMBEDDER: Optional[str] = None
try:
    import chromadb
    from chromadb.utils import embedding_functions

    chroma_client = chromadb.PersistentClient(path="./chroma_db")
    try:
        emb_fn = embedding_functions.SentenceTransformerEmbeddingFunction(
            model_name="all-MiniLM-L6-v2"
        )
        CHROMA_EMBEDDER = "sentence-transformers/all-MiniLM-L6-v2"
    except Exception:
        emb_fn = embedding_functions.DefaultEmbeddingFunction()
        CHROMA_EMBEDDER = "onnx-default/all-MiniLM-L6-v2"

    chroma_collection = chroma_client.get_or_create_collection(
        name="bug_vectors", embedding_function=emb_fn
    )

    existing_count = chroma_collection.count()
    existing_ids = set()
    if existing_count > 0:
        try:
            existing_ids = set(chroma_collection.get(include=[])["ids"])
        except Exception:
            existing_ids = set()

    missing = [p for p in BUG_PATTERNS if p["id"] not in existing_ids]
    if missing:
        chroma_collection.add(
            documents=[p["document"] for p in missing],
            metadatas=[
                {"bugId": p["bugId"], "solution": p["solution"], "url": p["url"]}
                for p in missing
            ],
            ids=[p["id"] for p in missing],
        )
    print(
        f"[AI-Service] ChromaDB ready ({chroma_collection.count()} bug patterns, embedder={CHROMA_EMBEDDER})."
    )
except ImportError:
    print("[AI-Service] chromadb not installed. Using in-memory bug similarity matcher.")
except Exception as e:
    chroma_collection = None
    CHROMA_EMBEDDER = None
    print(f"[AI-Service] ChromaDB error: {e}. Using in-memory bug similarity matcher.")


# ─── Request Models ───────────────────────────────────────────────────────────
class CodeRequest(BaseModel):
    code: str
    language: Optional[str] = "javascript"
    context: Optional[dict] = None
    projectId: Optional[str] = None


class DebugRequest(BaseModel):
    code: str
    language: str = "javascript"
    runtimeOutput: str = ""
    stackTrace: str = ""
    executionLogs: Optional[list] = Field(default_factory=list)
    previousRuns: Optional[list] = Field(default_factory=list)


class AutoFixRequest(BaseModel):
    code: str
    language: str = "javascript"
    issue: str


class SimilarBugRequest(BaseModel):
    errorMessage: str
    stackTrace: str = ""
    code: str = ""


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage] = Field(default_factory=list)
    workspaceContext: Optional[Dict[str, Any]] = Field(default_factory=dict)


# ─── LLM Invocation, Retry & JSON Parsing ────────────────────────────────────
def _is_transient_error(exc: Exception) -> bool:
    name = exc.__class__.__name__
    if name in {
        "RateLimitError",
        "APITimeoutError",
        "APIConnectionError",
        "InternalServerError",
    }:
        return True
    status_code = getattr(exc, "status_code", None)
    if status_code in {429, 500, 502, 503, 504}:
        return True
    msg = str(exc).lower()
    return any(
        token in msg
        for token in ["429", "rate limit", "timeout", "timed out", "temporarily unavailable", "bad gateway"]
    )


def _call_llm_with_retry(
    messages: List[dict],
    *,
    expect_json: bool = False,
    temperature: float = 0.1,
    max_tokens: int = 2048,
) -> Tuple[str, Optional[str]]:
    """
    Calls the configured OpenAI-compatible LLM (NVIDIA NIM or OpenAI) with
    exponential backoff retry on transient errors, and automatic failover to
    verified live NVIDIA models if the configured model returns 410/404 (EOL).
    Returns (content, error_reason). Never logs or returns API keys.
    """
    global ACTIVE_MODEL
    if llm_client is None:
        return "", "No LLM provider configured"

    use_json_format = expect_json
    last_error = "Unknown LLM error"
    tried_models: set[str] = set()

    while True:
        model_to_use = ACTIVE_MODEL
        tried_models.add(model_to_use)
        switch_model = False

        for attempt in range(AI_MAX_RETRIES + 1):
            try:
                kwargs: Dict[str, Any] = {
                    "model": model_to_use,
                    "messages": messages,
                    "temperature": temperature,
                    "max_tokens": max_tokens,
                }
                if use_json_format:
                    kwargs["response_format"] = {"type": "json_object"}

                response = llm_client.chat.completions.create(**kwargs)
                content = (response.choices[0].message.content or "").strip()
                if not content:
                    raise ValueError("LLM returned empty response")
                return content, None

            except Exception as exc:
                msg = str(exc)
                # If the provider rejects response_format=json_object, retry immediately without it
                if use_json_format and "response_format" in msg.lower():
                    use_json_format = False
                    continue

                status_code = getattr(exc, "status_code", None)
                last_error = (
                    f"{ACTIVE_PROVIDER} API error (HTTP {status_code}): {exc.__class__.__name__}"
                    if status_code
                    else f"{ACTIVE_PROVIDER} API error: {exc.__class__.__name__}"
                )
                print(f"[AI-Service] Attempt {attempt + 1}/{AI_MAX_RETRIES + 1} ({model_to_use}) failed: {last_error}")

                # Handle EOL / unavailable NVIDIA model (HTTP 410 / 404)
                if ACTIVE_PROVIDER == "nvidia" and status_code in {404, 410}:
                    env_fallback = (os.getenv("NVIDIA_FALLBACK_MODEL") or "").strip()
                    candidates = ([env_fallback] if env_fallback else []) + DEFAULT_NVIDIA_FALLBACK_MODELS
                    next_model = next((c for c in candidates if c not in tried_models), None)
                    if next_model:
                        print(
                            f"[AI-Service] Model '{model_to_use}' returned HTTP {status_code} (unavailable/EOL). "
                            f"Switching to live fallback model '{next_model}'."
                        )
                        ACTIVE_MODEL = next_model
                        switch_model = True
                        break

                if attempt < AI_MAX_RETRIES and _is_transient_error(exc):
                    time.sleep(min(4.0, 0.75 * (2 ** attempt)))
                    continue
                break

        if not switch_model:
            break

    return "", last_error


def _extract_json_object(raw_text: str) -> Optional[dict]:
    """Parses raw JSON, fenced ```json blocks, or embedded JSON objects."""
    if not raw_text:
        return None

    text = raw_text.strip()
    try:
        parsed = json.loads(text)
        return parsed if isinstance(parsed, dict) else None
    except json.JSONDecodeError:
        pass

    fence_match = re.search(r"```(?:json)?\s*(\{[\s\S]*\})\s*```", text, flags=re.IGNORECASE)
    if fence_match:
        try:
            parsed = json.loads(fence_match.group(1))
            return parsed if isinstance(parsed, dict) else None
        except json.JSONDecodeError:
            pass

    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end > start:
        try:
            parsed = json.loads(text[start : end + 1])
            return parsed if isinstance(parsed, dict) else None
        except json.JSONDecodeError:
            return None

    return None


def _normalize_line_number(line: Any, max_lines: int) -> Optional[int]:
    if isinstance(line, int) and 1 <= line <= max_lines:
        return line
    if isinstance(line, str) and line.isdigit():
        num = int(line)
        if 1 <= num <= max_lines:
            return num
    return None


def _normalize_finding(
    item: Any,
    *,
    default_category: str,
    default_severity: str,
    file_name: Optional[str],
    max_lines: int,
) -> dict:
    if isinstance(item, str):
        return {
            "title": item[:80],
            "text": item,
            "severity": default_severity,
            "category": default_category,
            "fileName": file_name,
            "line": None,
            "confidence": 75,
            "explanation": item,
            "impact": "",
            "suggestion": "",
            "correctedCode": None,
        }

    if not isinstance(item, dict):
        return {
            "title": "Finding",
            "text": str(item),
            "severity": default_severity,
            "category": default_category,
            "fileName": file_name,
            "line": None,
            "confidence": 60,
            "explanation": str(item),
            "impact": "",
            "suggestion": "",
            "correctedCode": None,
        }

    severity = str(item.get("severity") or default_severity).lower()
    if severity not in {"critical", "high", "medium", "low"}:
        severity = default_severity

    category = str(item.get("category") or default_category).lower()
    if category not in {"bug", "security", "performance", "quality", "maintainability", "improvement"}:
        category = default_category

    text = str(item.get("text") or item.get("title") or item.get("message") or "").strip()
    title = str(item.get("title") or text[:80] or "Code finding").strip()
    if not text:
        text = title

    conf_raw = item.get("confidence")
    confidence = int(conf_raw) if isinstance(conf_raw, (int, float)) else 80
    confidence = max(0, min(100, confidence))

    return {
        "title": title,
        "text": text,
        "severity": severity,
        "category": category,
        "fileName": item.get("fileName") or file_name,
        "line": _normalize_line_number(item.get("line"), max_lines),
        "confidence": confidence,
        "explanation": str(item.get("explanation") or "").strip() or text,
        "impact": str(item.get("impact") or "").strip(),
        "suggestion": str(item.get("suggestion") or "").strip(),
        "correctedCode": item.get("correctedCode") or None,
    }


# ─── Similar Bug Matching ─────────────────────────────────────────────────────
def _tokenize(text: str) -> List[str]:
    return [t for t in re.findall(r"[a-zA-Z0-9_]+", (text or "").lower()) if len(t) > 1]


def _in_memory_similar_bugs(query: str, top_k: int = 3) -> List[dict]:
    """Token-cosine similarity matcher over BUG_PATTERNS when ChromaDB is unavailable."""
    q_tokens = Counter(_tokenize(query))
    if not q_tokens:
        return []

    q_lower = query.lower()
    q_norm = math.sqrt(sum(v * v for v in q_tokens.values()))
    scored = []

    for pattern in BUG_PATTERNS:
        d_tokens = Counter(_tokenize(pattern["document"]))
        d_norm = math.sqrt(sum(v * v for v in d_tokens.values()))
        if d_norm == 0 or q_norm == 0:
            continue

        dot = sum(q_tokens[t] * d_tokens[t] for t in q_tokens if t in d_tokens)
        cosine = dot / (q_norm * d_norm)

        err_prefix = pattern["document"].split(":", 1)[0].strip().lower()
        short_err = err_prefix.split(".")[-1].strip()
        boost = 0.35 if (err_prefix and err_prefix in q_lower) or (len(short_err) > 5 and short_err in q_lower) else 0.0

        score = min(99.0, round((cosine + boost) * 100, 1))
        if score >= 15.0:
            scored.append(
                {
                    "bugId": pattern["bugId"],
                    "description": pattern["document"],
                    "similarityScore": score,
                    "solution": pattern["solution"],
                    "referenceUrl": pattern["url"],
                }
            )

    scored.sort(key=lambda x: x["similarityScore"], reverse=True)
    return scored[:top_k]


# ─── Rule-Based Fallback Engines ──────────────────────────────────────────────
def _rule_based_analyze(
    code: str,
    language: str,
    file_name: Optional[str] = None,
    fallback_reason: Optional[str] = None,
) -> dict:
    """Smart rule-based static analysis across all Inspectra-supported languages."""
    lang = (language or "javascript").lower()
    bugs: List[dict] = []
    optimizations: List[dict] = []
    score = 88
    lines = code.split("\n")

    def add_finding(bucket: List[dict], **kwargs: Any) -> None:
        line_no = kwargs.get("line")
        title = kwargs["title"]
        prefix = f"Line {line_no}: " if line_no else ""
        bucket.append(
            {
                "title": title,
                "text": f"{prefix}{title}",
                "severity": kwargs.get("severity", "medium"),
                "category": kwargs.get("category", "bug"),
                "fileName": file_name,
                "line": line_no,
                "confidence": kwargs.get("confidence", 85),
                "explanation": kwargs.get("explanation", ""),
                "impact": kwargs.get("impact", ""),
                "suggestion": kwargs.get("suggestion", ""),
                "correctedCode": kwargs.get("correctedCode"),
            }
        )

    # Cross-language security check: hardcoded secrets
    for i, line in enumerate(lines, 1):
        if re.search(
            r"(api[_-]?key|password|secret|token)\s*[:=]\s*['\"][A-Za-z0-9_\-!@#$%]{8,}['\"]",
            line,
            flags=re.IGNORECASE,
        ):
            if "example" not in line.lower() and "replace_me" not in line.lower():
                add_finding(
                    bugs,
                    title="Possible hardcoded credential or secret detected.",
                    severity="critical",
                    category="security",
                    line=i,
                    confidence=85,
                    explanation="Embedding credentials directly in source code exposes them in version control and build artifacts.",
                    impact="Unauthorized access to external services, databases, or user accounts.",
                    suggestion="Load secrets from environment variables or a secret manager.",
                )

    if lang in ["javascript", "typescript"]:
        for i, line in enumerate(lines, 1):
            stripped = line.strip()
            if stripped.startswith("//"):
                continue
            if re.search(r"[^=!<>]==[^=]", line) and "http" not in stripped:
                add_finding(
                    bugs,
                    title="Use strict equality (===) instead of loose equality (==).",
                    severity="medium",
                    category="bug",
                    line=i,
                    confidence=88,
                    explanation="JavaScript's == operator performs implicit type coercion, which can cause subtle logic bugs.",
                    impact="Unexpected truthy comparisons (e.g., 0 == false, '' == 0).",
                    suggestion="Replace == with ===.",
                    correctedCode=re.sub(r"([^=!<>])==([^=])", r"\1===\2", line.rstrip()),
                )
            if re.search(r"\beval\s*\(", stripped):
                add_finding(
                    bugs,
                    title="Avoid eval() due to arbitrary code execution risk.",
                    severity="critical",
                    category="security",
                    line=i,
                    confidence=96,
                    explanation="eval() executes arbitrary strings as JavaScript code.",
                    impact="Remote or client-side code injection vulnerabilities.",
                    suggestion="Replace eval() with safe parsing (JSON.parse) or explicit mapping.",
                )
            if "console.log" in stripped and len(lines) > 5:
                add_finding(
                    optimizations,
                    title="Remove or replace console.log() before production deployment.",
                    severity="low",
                    category="quality",
                    line=i,
                    confidence=85,
                    explanation="Debug console statements add log noise and may leak sensitive values.",
                    impact="Reduced signal-to-noise in logs and potential data exposure.",
                    suggestion="Use a structured logging library or remove debug statements.",
                )
            if re.match(r"^\s*var\s+", line):
                add_finding(
                    optimizations,
                    title="Use 'const' or 'let' instead of 'var'.",
                    severity="low",
                    category="maintainability",
                    line=i,
                    confidence=92,
                    explanation="var is function-scoped and hoisted, which can lead to accidental shadowing.",
                    impact="Harder-to-reason-about variable scope.",
                    suggestion="Replace var with const (preferred) or let.",
                    correctedCode=re.sub(r"^(\s*)var(\s+)", r"\1let\2", line.rstrip(), count=1),
                )
            if ".length" in stripped and "if" not in stripped and "?" not in stripped:
                add_finding(
                    bugs,
                    title="Accessing .length without a null/undefined guard.",
                    severity="low",
                    category="bug",
                    line=i,
                    confidence=65,
                    explanation="If the target value is null or undefined at runtime, reading .length throws a TypeError.",
                    impact="Potential runtime crash on missing input.",
                    suggestion="Use optional chaining: value?.length.",
                )

    elif lang == "python":
        for i, line in enumerate(lines, 1):
            stripped = line.strip()
            if stripped.startswith(("#", "//", "/*", "*")):
                continue
            if stripped.startswith("except:") or stripped == "except Exception:":
                add_finding(
                    bugs,
                    title="Broad/bare except clause catches too many exceptions.",
                    severity="medium",
                    category="bug",
                    line=i,
                    confidence=88,
                    explanation="Bare except clauses swallow SystemExit, KeyboardInterrupt, and unrelated failures.",
                    impact="Masks root causes and complicates debugging.",
                    suggestion="Catch specific exception types such as except ValueError:.",
                )
            if re.search(r"def\s+\w+\s*\([^)]*=\s*(\[\]|\{\})", stripped):
                add_finding(
                    bugs,
                    title="Mutable default argument detected in function definition.",
                    severity="high",
                    category="bug",
                    line=i,
                    confidence=93,
                    explanation="Default list/dict objects are created once at definition time and shared across invocations.",
                    impact="Cross-request or cross-call state leakage.",
                    suggestion="Use None as the default and initialize inside the function body.",
                )
            if re.search(r"\b(eval|exec)\s*\(", stripped):
                add_finding(
                    bugs,
                    title="Avoid eval()/exec() due to code injection risk.",
                    severity="critical",
                    category="security",
                    line=i,
                    confidence=96,
                    explanation="Dynamically executing strings opens code-injection attack vectors.",
                    impact="Arbitrary code execution.",
                    suggestion="Use ast.literal_eval() or explicit dispatch tables.",
                )
            if re.search(
                r"(execute|cursor\.execute)\s*\(\s*(f['\"]|.*['\"]\s*\+)", stripped
            ) or re.search(
                r"=\s*f?['\"][^'\"]*\b(SELECT|INSERT|UPDATE|DELETE)\b[^'\"]*\{", stripped, flags=re.IGNORECASE
            ) or re.search(
                r"\b(SELECT|INSERT|UPDATE|DELETE)\b[^;]*['\"]\s*\+", stripped, flags=re.IGNORECASE
            ):
                add_finding(
                    bugs,
                    title="Potential SQL injection via string concatenation/f-string.",
                    severity="critical",
                    category="security",
                    line=i,
                    confidence=90,
                    explanation="Interpolating untrusted values into SQL strings allows attackers to alter query structure.",
                    impact="Unauthorized data access or modification.",
                    suggestion="Use parameterized SQL queries with placeholders.",
                )
            if "print(" in stripped and len(lines) > 5:
                add_finding(
                    optimizations,
                    title="Consider using the logging module instead of print().",
                    severity="low",
                    category="quality",
                    line=i,
                    confidence=75,
                    explanation="logging provides severity levels, timestamps, and configurable outputs.",
                    impact="Less controllable observability in production.",
                    suggestion="Use import logging; logging.info(...).",
                )
            if re.match(r"^\s*import\s+\*|^\s*from\s+\S+\s+import\s+\*", line):
                add_finding(
                    bugs,
                    title="Wildcard import pollutes the namespace.",
                    severity="high",
                    category="maintainability",
                    line=i,
                    confidence=90,
                    explanation="Wildcard imports obscure symbol origins and can overwrite existing names.",
                    impact="Hidden naming collisions and harder static analysis.",
                    suggestion="Import only required symbols explicitly.",
                )

    elif lang == "csharp":
        for i, line in enumerate(lines, 1):
            stripped = line.strip()
            if stripped.startswith("//"):
                continue
            if re.search(r"\basync\s+void\b", stripped):
                add_finding(
                    bugs,
                    title="Avoid 'async void' outside event handlers.",
                    severity="high",
                    category="bug",
                    line=i,
                    confidence=90,
                    explanation="Exceptions thrown in async void methods cannot be awaited and can crash the host process.",
                    impact="Unhandled process crash and lost error context.",
                    suggestion="Return Task or Task<T> instead.",
                )
            if re.search(r"\.(Result|Wait\(\))\b", stripped):
                add_finding(
                    bugs,
                    title="Blocking async call (.Result/.Wait()) may cause deadlocks.",
                    severity="medium",
                    category="performance",
                    line=i,
                    confidence=85,
                    explanation="Synchronously blocking on Tasks causes thread-pool starvation and deadlocks.",
                    impact="Degraded throughput or hung requests.",
                    suggestion="Await the Task asynchronously.",
                )
            if re.search(r"catch\s*(\([^)]*\))?\s*\{\s*\}", stripped):
                add_finding(
                    bugs,
                    title="Empty catch block silently swallows exceptions.",
                    severity="medium",
                    category="quality",
                    line=i,
                    confidence=88,
                    explanation="Ignoring exceptions hides runtime failures.",
                    impact="Silent data corruption or difficult debugging.",
                    suggestion="Log or handle the exception explicitly.",
                )

    elif lang == "java":
        for i, line in enumerate(lines, 1):
            stripped = line.strip()
            if stripped.startswith("//"):
                continue
            if re.search(r'==\s*"|"\s*==', stripped):
                add_finding(
                    bugs,
                    title="String comparison using == compares references, not values.",
                    severity="high",
                    category="bug",
                    line=i,
                    confidence=92,
                    explanation="In Java, == checks reference identity rather than string content.",
                    impact="Logical bugs when strings are constructed dynamically.",
                    suggestion='Use "literal".equals(value).',
                )
            if re.search(r"catch\s*\([^)]*\)\s*\{\s*\}", stripped):
                add_finding(
                    bugs,
                    title="Empty catch block silently swallows exceptions.",
                    severity="medium",
                    category="quality",
                    line=i,
                    confidence=88,
                    explanation="Swallowing exceptions obscures failures.",
                    impact="Silent error propagation.",
                    suggestion="Log or rethrow the exception.",
                )

    elif lang == "go":
        for i, line in enumerate(lines, 1):
            stripped = line.strip()
            if stripped.startswith("//"):
                continue
            if re.search(r"_\s*=", stripped):
                add_finding(
                    optimizations,
                    title="Discarded return value or error ('_ = ...').",
                    severity="medium",
                    category="quality",
                    line=i,
                    confidence=75,
                    explanation="Ignoring errors in Go hides runtime failures.",
                    impact="Unexpected zero values or silent failures.",
                    suggestion="Check returned errors with: if err != nil { return err }.",
                )
            if "panic(" in stripped:
                add_finding(
                    bugs,
                    title="panic() crashes the current goroutine/program.",
                    severity="medium",
                    category="bug",
                    line=i,
                    confidence=82,
                    explanation="Prefer explicit error returns so callers can handle failures gracefully.",
                    impact="Service crash on recoverable errors.",
                    suggestion="Return an error value instead of panicking.",
                )

    elif lang == "rust":
        for i, line in enumerate(lines, 1):
            stripped = line.strip()
            if stripped.startswith("//"):
                continue
            if ".unwrap()" in stripped:
                add_finding(
                    optimizations,
                    title=".unwrap() panics on None/Err.",
                    severity="medium",
                    category="bug",
                    line=i,
                    confidence=86,
                    explanation="Calling .unwrap() crashes the thread when encountering None or Err.",
                    impact="Avoidable runtime panic.",
                    suggestion="Use ?, match, if let, or .expect('reason').",
                )
            if re.search(r"\bunsafe\s*\{", stripped):
                add_finding(
                    bugs,
                    title="unsafe block bypasses Rust memory safety guarantees.",
                    severity="high",
                    category="security",
                    line=i,
                    confidence=92,
                    explanation="Unsafe code requires manual invariant verification.",
                    impact="Potential memory corruption or undefined behavior.",
                    suggestion="Keep unsafe minimal and document invariants.",
                )

    non_empty = len([l for l in lines if l.strip()])
    if non_empty > 200:
        add_finding(
            optimizations,
            title="File exceeds 200 non-empty lines; consider modularizing.",
            severity="medium",
            category="maintainability",
            line=None,
            confidence=80,
            explanation="Large files are harder to review, test, and maintain.",
            impact="Increased cognitive load and merge conflicts.",
            suggestion="Extract cohesive helpers into separate modules.",
        )

    score -= len(bugs) * 8
    score -= len(optimizations) * 3
    score = max(10, min(100, score))

    if not bugs and not optimizations:
        score = 92
        explanation = f"Offline rule-based {lang} analysis complete. No obvious issues detected."
    else:
        explanation = (
            f"Offline rule-based {lang} analysis complete. Found {len(bugs)} issue(s) "
            f"and {len(optimizations)} suggestion(s)."
        )
    if fallback_reason:
        explanation += f" (Fallback triggered: {fallback_reason})"

    return {
        "bugs": bugs,
        "optimizations": optimizations,
        "score": score,
        "explanation": explanation,
        "mode": "rule-based",
        "provider": "fallback",
        "model": "rule-based",
        "isFallback": True,
        "fallbackReason": fallback_reason,
    }


def _rule_based_debug(
    code: str,
    language: str,
    runtime_output: str,
    stack_trace: str,
    fallback_reason: Optional[str] = None,
) -> dict:
    """Heuristic runtime debugger when LLM is unavailable."""
    error_text = f"{stack_trace}\n{runtime_output}".strip()
    lower = error_text.lower()

    rules = [
        (
            r"referenceerror:\s*(\w+)\s+is not defined",
            "high",
            0.90,
            lambda m: (
                f"Identifier '{m.group(1)}' is referenced before being declared or imported.",
                f"Check spelling, scope, and declarations for '{m.group(1)}'. Declare it with const/let or import it before use.",
            ),
        ),
        (
            r"typeerror:\s*cannot read propert(?:y|ies) of (undefined|null)",
            "high",
            0.88,
            lambda m: (
                f"Attempted to access a property on '{m.group(1)}'.",
                "Guard property access with optional chaining (obj?.prop) or initialize the variable before reading from it.",
            ),
        ),
        (
            r"syntaxerror",
            "high",
            0.86,
            lambda _: (
                "Code failed to parse due to a syntax error.",
                "Check for missing brackets, quotes, commas, colons, or unexpected tokens near the line reported in the stack trace.",
            ),
        ),
        (
            r"zerodivisionerror",
            "high",
            0.93,
            lambda _: (
                "Division by zero occurred at runtime.",
                "Validate that the divisor is not zero before performing division.",
            ),
        ),
        (
            r"indexerror:\s*list index out of range",
            "high",
            0.91,
            lambda _: (
                "Attempted to access a list element outside valid bounds.",
                "Check len(list) before indexing or iterate directly over the collection.",
            ),
        ),
        (
            r"keyerror:\s*([^\n]+)",
            "medium",
            0.89,
            lambda m: (
                f"Dictionary key {m.group(1).strip()} was not found.",
                "Use dict.get(key, default) or verify the key exists with `if key in dict:`.",
            ),
        ),
        (
            r"nameerror:\s*name '([^']+)' is not defined",
            "high",
            0.92,
            lambda m: (
                f"Python name '{m.group(1)}' is not defined in the current scope.",
                f"Verify spelling and ensure '{m.group(1)}' is assigned or imported before use.",
            ),
        ),
        (
            r"nullreferenceexception",
            "high",
            0.90,
            lambda _: (
                "A null object reference was dereferenced in C#.",
                "Initialize the object before use or apply null-conditional checks (obj?.Member).",
            ),
        ),
        (
            r"nullpointerexception",
            "high",
            0.90,
            lambda _: (
                "A null reference was dereferenced in Java.",
                "Check for null before calling methods on the object, or use Optional.",
            ),
        ),
        (
            r"recursionerror",
            "high",
            0.91,
            lambda _: (
                "Maximum recursion depth exceeded (missing or unreachable base case).",
                "Ensure the recursive function converges toward a clear base case, or switch to an iterative loop.",
            ),
        ),
    ]

    for pattern, severity, confidence, builder in rules:
        match = re.search(pattern, error_text, flags=re.IGNORECASE)
        if match:
            root_cause, explanation = builder(match)
            return {
                "rootCause": root_cause,
                "confidence": confidence,
                "severity": severity,
                "explanation": f"{explanation} (Diagnosed via offline rule-based debugger.)",
                "suggestedFix": None,
                "improvedCode": None,
                "provider": "fallback",
                "model": "rule-based",
                "isFallback": True,
                "fallbackReason": fallback_reason,
            }

    if "docker" in lower and "unavailable" in lower:
        return {
            "rootCause": "Code execution container runtime (Docker) is unavailable.",
            "confidence": 0.95,
            "severity": "medium",
            "explanation": "Start Docker Desktop and ensure the runtime image can be pulled, then re-run your code.",
            "suggestedFix": None,
            "improvedCode": None,
            "provider": "fallback",
            "model": "rule-based",
            "isFallback": True,
            "fallbackReason": fallback_reason,
        }

    if error_text:
        first_line = next((l.strip() for l in error_text.splitlines() if l.strip()), error_text[:200])
        return {
            "rootCause": first_line[:220],
            "confidence": 0.55,
            "severity": "medium",
            "explanation": "Offline rule-based debugger captured the primary error line from runtime output.",
            "suggestedFix": None,
            "improvedCode": None,
            "provider": "fallback",
            "model": "rule-based",
            "isFallback": True,
            "fallbackReason": fallback_reason,
        }

    return {
        "rootCause": "No runtime error details were provided.",
        "confidence": 0.3,
        "severity": "low",
        "explanation": "Run code that produces an error or stack trace to receive root-cause diagnostics.",
        "suggestedFix": None,
        "improvedCode": None,
        "provider": "fallback",
        "model": "rule-based",
        "isFallback": True,
        "fallbackReason": fallback_reason,
    }


def _rule_based_autofix(
    code: str,
    language: str,
    issue: str,
    fallback_reason: Optional[str] = None,
) -> dict:
    """Deterministic auto-fix helper for common rule-based issues."""
    lang = (language or "javascript").lower()
    issue_lower = (issue or "").lower()
    lines = code.splitlines()

    line_match = re.search(r"\bline\s+(\d+)\b", issue_lower)
    target_idx = int(line_match.group(1)) - 1 if line_match else None
    indices = (
        [target_idx]
        if target_idx is not None and 0 <= target_idx < len(lines)
        else list(range(len(lines)))
    )

    def ok_patch(explanation: str, confidence: int, orig: str, repl: str) -> dict:
        return {
            "explanation": explanation,
            "confidence": confidence,
            "diff": {"original": orig, "replacement": repl},
            "full_code": "\n".join(lines),
            "provider": "fallback",
            "model": "rule-based",
            "isFallback": True,
            "fallbackReason": fallback_reason,
        }

    if lang in ["javascript", "typescript"]:
        if "strict equality" in issue_lower or "===" in issue_lower or "==" in issue_lower:
            for i in indices:
                if re.search(r"[^=!<>]==[^=]", lines[i]):
                    orig = lines[i]
                    repl = re.sub(r"([^=!<>])==([^=])", r"\1===\2", orig)
                    lines[i] = repl
                    return ok_patch(
                        f"Replaced loose equality (==) with strict equality (===) on line {i + 1}.",
                        92,
                        orig,
                        repl,
                    )
        if "'var'" in issue_lower or "var " in issue_lower:
            for i in indices:
                if re.match(r"^\s*var\s+", lines[i]):
                    orig = lines[i]
                    repl = re.sub(r"^(\s*)var(\s+)", r"\1let\2", orig, count=1)
                    lines[i] = repl
                    return ok_patch(
                        f"Replaced 'var' with block-scoped 'let' on line {i + 1}.",
                        90,
                        orig,
                        repl,
                    )
        if "console.log" in issue_lower:
            for i in indices:
                if "console.log" in lines[i] and not lines[i].lstrip().startswith("//"):
                    orig = lines[i]
                    indent = orig[: len(orig) - len(orig.lstrip())]
                    repl = f"{indent}// {orig.lstrip()} // removed for production"
                    lines[i] = repl
                    return ok_patch(
                        f"Commented out console.log statement on line {i + 1}.",
                        85,
                        orig,
                        repl,
                    )

    if lang == "python":
        if "except" in issue_lower:
            for i in indices:
                if lines[i].strip() == "except:":
                    orig = lines[i]
                    indent = orig[: len(orig) - len(orig.lstrip())]
                    repl = f"{indent}except Exception as exc:"
                    lines[i] = repl
                    return ok_patch(
                        f"Replaced bare except clause with explicit exception binding on line {i + 1}.",
                        85,
                        orig,
                        repl,
                    )
        if "wildcard import" in issue_lower or "import *" in issue_lower:
            for i in indices:
                if "import *" in lines[i]:
                    orig = lines[i]
                    repl = f"# TODO: Replace wildcard import with explicit names\n{orig}"
                    lines[i] = repl
                    return ok_patch(
                        f"Flagged wildcard import on line {i + 1} for explicit replacement.",
                        65,
                        orig,
                        repl,
                    )

    return {
        "explanation": (
            "Automatic rule-based patch is not available for this specific issue."
            + (f" ({fallback_reason})" if fallback_reason else "")
        ),
        "confidence": 0,
        "diff": {"original": "", "replacement": ""},
        "full_code": code,
        "provider": "fallback",
        "model": "rule-based",
        "isFallback": True,
        "fallbackReason": fallback_reason,
    }


def _rule_based_chat(
    messages: List[ChatMessage],
    workspace_context: dict,
    fallback_reason: Optional[str] = None,
) -> dict:
    code = str(workspace_context.get("code") or "")
    language = str(workspace_context.get("language") or "javascript")
    file_name = str(workspace_context.get("fileName") or "current file")
    last_user_msg = next((m.content for m in reversed(messages) if m.role == "user"), "").strip()

    if code.strip():
        analysis = _rule_based_analyze(code, language, file_name=file_name)
        lines = [
            f"I inspected **{file_name}** ({language}) using the offline analyzer (Score: **{analysis['score']}/100**)."
        ]
        if last_user_msg:
            lines.append(f"\nRegarding: *\"{last_user_msg[:120]}\"*")
        if analysis["bugs"]:
            lines.append("\n**Top issues found:**")
            for b in analysis["bugs"][:3]:
                lines.append(f"- [{b['severity'].upper()}] {b['text']}")
        if analysis["optimizations"]:
            lines.append("\n**Suggestions:**")
            for o in analysis["optimizations"][:3]:
                lines.append(f"- {o['text']}")
        if not analysis["bugs"] and not analysis["optimizations"]:
            lines.append("\nNo obvious static issues were detected in the current editor buffer.")
        if fallback_reason:
            lines.append(f"\n*(Offline fallback active: {fallback_reason})*")
        return {
            "message": "\n".join(lines),
            "role": "assistant",
            "provider": "fallback",
            "model": "rule-based",
            "isFallback": True,
            "fallbackReason": fallback_reason,
        }

    return {
        "message": "Open a file or paste code into the editor to analyze it.",
        "role": "assistant",
        "provider": "fallback",
        "model": "rule-based",
        "isFallback": True,
        "fallbackReason": fallback_reason,
    }


# ─── Endpoints ────────────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {
        "status": "ok",
        "version": "3.1.0",
        "provider": ACTIVE_PROVIDER,
        "model": ACTIVE_MODEL,
        "llmConfigured": llm_client is not None,
        "openai": ACTIVE_PROVIDER == "openai" and llm_client is not None,  # backward compat
        "nvidia": ACTIVE_PROVIDER == "nvidia" and llm_client is not None,
        "chromadb": chroma_collection is not None,
        "chromadb_embedder": CHROMA_EMBEDDER,
        "bug_patterns": chroma_collection.count() if chroma_collection else len(BUG_PATTERNS),
        "similar_bugs_mode": "chromadb" if chroma_collection else "in-memory",
    }


@app.post("/analyze")
async def analyze_code(request: CodeRequest):
    language = request.language or "javascript"
    context = request.context or {}
    file_name = context.get("fileName") if isinstance(context, dict) else None
    max_lines = max(1, len(request.code.splitlines()))

    if llm_client is None:
        return _rule_based_analyze(request.code, language, file_name=file_name)

    code_lines = request.code.splitlines()
    numbered_code = "\n".join(f"{idx}: {line}" for idx, line in enumerate(code_lines, 1))
    is_large = len(code_lines) > 40 or len(request.code) > 1500
    limits_hint = "Max 4 bugs, max 2 optimizations, ultra-concise fields." if is_large else "Max 5 bugs, max 3 optimizations."
    # Compact schema prompt keeps LLM output concise & fast (benchmarked >3x faster on NVIDIA NIM)
    system_prompt = (
        f"Principal {language} code & security reviewer. Output ONLY valid minified JSON (no markdown, no prose). "
        'Schema: {"score":0-100,"explanation":"<=2 sentences",'
        '"bugs":[{"title":"short","severity":"critical|high|medium|low",'
        '"category":"bug|security|performance|quality|maintainability",'
        '"line":int|null,"confidence":0-100,"explanation":"short",'
        '"impact":"short","suggestion":"short","correctedCode":"1-2 line snippet or null"}],'
        '"optimizations":[{"title":"short","severity":"low|medium",'
        '"category":"performance|quality|maintainability|improvement",'
        '"line":int|null,"suggestion":"short"}]}. '
        f"Only report real defects using exact numbered lines (null if file-wide). {limits_hint}"
    )

    raw, err = _call_llm_with_retry(
        [
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": f"File: {file_name or 'untitled'}\nLanguage: {language}\n\n{numbered_code}",
            },
        ],
        expect_json=True,
        temperature=0.1,
        max_tokens=900,
    )

    if err:
        return _rule_based_analyze(request.code, language, file_name=file_name, fallback_reason=err)

    parsed = _extract_json_object(raw)
    if not parsed:
        return _rule_based_analyze(
            request.code,
            language,
            file_name=file_name,
            fallback_reason=f"{ACTIVE_PROVIDER} returned non-JSON output",
        )

    bugs = [
        _normalize_finding(
            item,
            default_category="bug",
            default_severity="medium",
            file_name=file_name,
            max_lines=max_lines,
        )
        for item in (parsed.get("bugs") or [])
    ]
    optimizations = [
        _normalize_finding(
            item,
            default_category="improvement",
            default_severity="low",
            file_name=file_name,
            max_lines=max_lines,
        )
        for item in (parsed.get("optimizations") or [])
    ]
    raw_score = parsed.get("score")
    score = int(raw_score) if isinstance(raw_score, (int, float)) else 75
    score = max(0, min(100, score))

    return {
        "bugs": bugs,
        "optimizations": optimizations,
        "score": score,
        "explanation": str(parsed.get("explanation") or "Analysis completed.").strip(),
        "mode": ACTIVE_PROVIDER,
        "provider": ACTIVE_PROVIDER,
        "model": ACTIVE_MODEL,
        "isFallback": False,
        "fallbackReason": None,
    }


@app.post("/debug")
async def debug_code(request: DebugRequest):
    if llm_client is None:
        return _rule_based_debug(
            request.code, request.language, request.runtimeOutput, request.stackTrace
        )

    system_prompt = (
        f"Expert {request.language} debugger. Output ONLY valid minified JSON. "
        'Schema: {"rootCause":"1 sentence","confidence":0.0-1.0,'
        '"severity":"critical|high|medium|low","explanation":"concise",'
        '"suggestedFix":{"before":"failing snippet","after":"fixed snippet"},'
        '"improvedCode":"complete corrected file"}.'
    )

    raw, err = _call_llm_with_retry(
        [
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": (
                    f"Language: {request.language}\nCode:\n{request.code}"
                    f"\nOutput:\n{request.runtimeOutput}\nTrace:\n{request.stackTrace}"
                ),
            },
        ],
        expect_json=True,
        temperature=0.1,
        max_tokens=1000,
    )

    if err:
        return _rule_based_debug(
            request.code,
            request.language,
            request.runtimeOutput,
            request.stackTrace,
            fallback_reason=err,
        )

    parsed = _extract_json_object(raw)
    if not parsed:
        return _rule_based_debug(
            request.code,
            request.language,
            request.runtimeOutput,
            request.stackTrace,
            fallback_reason=f"{ACTIVE_PROVIDER} returned non-JSON output",
        )

    conf = parsed.get("confidence")
    confidence = float(conf) if isinstance(conf, (int, float)) else 0.75
    if confidence > 1.0:
        confidence = round(confidence / 100.0, 2)
    confidence = max(0.0, min(1.0, confidence))

    severity = str(parsed.get("severity") or "high").lower()
    if severity not in {"critical", "high", "medium", "low"}:
        severity = "high"

    suggested_fix = parsed.get("suggestedFix")
    if isinstance(suggested_fix, str):
        suggested_fix = {"before": "", "after": suggested_fix}

    return {
        "rootCause": str(parsed.get("rootCause") or "Root cause analysis completed.").strip(),
        "confidence": confidence,
        "severity": severity,
        "explanation": str(parsed.get("explanation") or "").strip(),
        "suggestedFix": suggested_fix if isinstance(suggested_fix, dict) else None,
        "improvedCode": parsed.get("improvedCode") or None,
        "provider": ACTIVE_PROVIDER,
        "model": ACTIVE_MODEL,
        "isFallback": False,
        "fallbackReason": None,
    }


@app.post("/autofix")
async def autofix_code(request: AutoFixRequest):
    if llm_client is None:
        return _rule_based_autofix(request.code, request.language, request.issue)

    system_prompt = (
        f"Senior {request.language} engineer. Output ONLY valid minified JSON with a minimal, safe patch. "
        'Schema: {"explanation":"concise","confidence":0-100,'
        '"diff":{"original":"exact changed lines","replacement":"fixed lines"},'
        '"full_code":"complete fixed file preserving unrelated code"}.'
    )

    raw, err = _call_llm_with_retry(
        [
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": f"Language: {request.language}\nIssue: {request.issue}\nCode:\n{request.code}",
            },
        ],
        expect_json=True,
        temperature=0.1,
        max_tokens=1400,
    )

    if err:
        return _rule_based_autofix(request.code, request.language, request.issue, fallback_reason=err)

    parsed = _extract_json_object(raw)
    if not parsed or not parsed.get("full_code"):
        return _rule_based_autofix(
            request.code,
            request.language,
            request.issue,
            fallback_reason=f"{ACTIVE_PROVIDER} returned invalid patch JSON",
        )

    conf = parsed.get("confidence")
    confidence = int(conf) if isinstance(conf, (int, float)) else 85
    confidence = max(0, min(100, confidence))
    diff = parsed.get("diff") if isinstance(parsed.get("diff"), dict) else {}

    return {
        "explanation": str(parsed.get("explanation") or "Generated suggested patch.").strip(),
        "confidence": confidence,
        "diff": {
            "original": str(diff.get("original") or ""),
            "replacement": str(diff.get("replacement") or ""),
        },
        "full_code": str(parsed.get("full_code")),
        "provider": ACTIVE_PROVIDER,
        "model": ACTIVE_MODEL,
        "isFallback": False,
        "fallbackReason": None,
    }


@app.post("/similar-bugs")
async def similar_bugs(request: SimilarBugRequest):
    query = f"{request.errorMessage} {request.stackTrace}".strip()
    if not query:
        return {
            "matches": [],
            "retrievalMode": "chromadb" if chroma_collection else "in-memory",
            "isFallback": chroma_collection is None,
            "corpusSize": chroma_collection.count() if chroma_collection else len(BUG_PATTERNS),
        }

    if chroma_collection is None:
        return {
            "matches": _in_memory_similar_bugs(query),
            "retrievalMode": "in-memory",
            "isFallback": True,
            "corpusSize": len(BUG_PATTERNS),
        }

    try:
        results = chroma_collection.query(query_texts=[query], n_results=3)
        matches = []

        if results and results.get("documents") and results["documents"][0]:
            for i in range(len(results["documents"][0])):
                dist = results["distances"][0][i] if results.get("distances") else 1.0
                sim = max(0, round(100 - (dist * 25), 1))
                if sim < 10:
                    continue

                doc = results["documents"][0][i]
                meta = results["metadatas"][0][i]
                matches.append(
                    {
                        "bugId": meta.get("bugId", "UNKNOWN"),
                        "description": doc,
                        "similarityScore": sim,
                        "solution": meta.get("solution", ""),
                        "referenceUrl": meta.get("url", ""),
                    }
                )

        matches.sort(key=lambda x: x["similarityScore"], reverse=True)
        return {
            "matches": matches,
            "retrievalMode": "chromadb",
            "isFallback": False,
            "corpusSize": chroma_collection.count(),
        }
    except Exception as e:
        print(f"[AI-Service] ChromaDB query error: {e}")
        return {
            "matches": _in_memory_similar_bugs(query),
            "retrievalMode": "in-memory",
            "isFallback": True,
            "corpusSize": len(BUG_PATTERNS),
        }


@app.post("/chat")
async def chat(request: ChatRequest):
    """Context-aware AI chat with typed schema, review-findings context, and fallback."""
    workspace_context = request.workspaceContext or {}

    if llm_client is None:
        return _rule_based_chat(request.messages, workspace_context)

    system_content = f"""You are an expert AI coding assistant integrated into Inspectra, an AI-powered code review & debugging platform.
Workspace context:
- Language: {workspace_context.get('language', 'unknown')}
- File: {workspace_context.get('fileName', 'unknown')}
- Project: {workspace_context.get('projectName', 'unknown')}

Reference the user's actual code and review findings directly. Be concise, accurate, and provide runnable fixes when relevant."""

    formatted_messages = [{"role": "system", "content": system_content}]
    if workspace_context.get("code"):
        formatted_messages.append(
            {
                "role": "system",
                "content": (
                    f"Current code in editor:\n```{workspace_context.get('language', '')}\n"
                    f"{workspace_context.get('code', '')}\n```"
                ),
            }
        )
    if workspace_context.get("findings"):
        formatted_messages.append(
            {
                "role": "system",
                "content": f"Current review findings summary:\n{json.dumps(workspace_context['findings'])[:3000]}",
            }
        )
    formatted_messages.extend([{"role": m.role, "content": m.content} for m in request.messages])

    content, err = _call_llm_with_retry(
        formatted_messages,
        expect_json=False,
        temperature=0.25,
        max_tokens=1500,
    )
    if err:
        return _rule_based_chat(request.messages, workspace_context, fallback_reason=err)

    return {
        "message": content,
        "role": "assistant",
        "provider": ACTIVE_PROVIDER,
        "model": ACTIVE_MODEL,
        "isFallback": False,
        "fallbackReason": None,
    }
