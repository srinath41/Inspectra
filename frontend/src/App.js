import { useState } from "react";
import EditorPanel from "./Components/EditorPanel";
import Toolbar from "./Components/Toolbar";
import Tabs from "./Components/Tabs";
import ExecutionPanel from "./Components/ExecutionPanel";
import AnalysisPanel from "./Components/AnalysisPanel";
import ScoreBar from "./Components/ScoreBar";
import { analyzeCodeApi, executeCodeApi } from "./Services/ApiService";
import Sidebar from "./Components/Sidebar";
import { saveRun } from "./Services/CodeCrudService";

function App() {
  const [code, setCode] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [execution, setExecution] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("execution");

  const runCode = async () => {
  setLoading(true);
  setActiveTab("execution");

  const execData = await executeCodeApi(code);
  setExecution(execData);

  // 🔥 SAVE (temporary analysis = empty)
  await saveRun({
    code,
    language: "javascript",
    analysis: analysis || {},
    output: execData.output,
    error: execData.error,
  });

  setLoading(false);
};

  const handleSelectRun = (run) => {
  setCode(run.code);
  setExecution({
    output: run.output,
    error: run.error,
  });
  setAnalysis(run.analysis);
};

  const analyzeCode = async () => {
  setLoading(true);
  setActiveTab("analysis");

  const analysisData = await analyzeCodeApi(code);
  setAnalysis(analysisData);

  // 🔥 SAVE (execution may be null)
  await saveRun({
    code,
    language: "javascript",
    analysis: analysisData,
    output: execution?.output || "",
    error: execution?.error || "",
  });

  setLoading(false);
};

  return (
    <div className="h-screen flex bg-slate-900 text-gray-200">

  {/* Sidebar */}
  <Sidebar onSelectRun={handleSelectRun} />

  {/* Editor */}
  <EditorPanel code={code} setCode={setCode} />

  {/* Right Panel */}
  <div className="w-[30%] flex flex-col">

    <div className="flex justify-between p-2 bg-slate-950 border-b border-slate-800">
      <Toolbar
        runCode={runCode}
        analyzeCode={analyzeCode}
        loading={loading}
        activeTab={activeTab}
      />

      {analysis && <ScoreBar score={analysis.score} />}
    </div>

    <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />

    <div className="p-4 flex-1 overflow-auto">
      {activeTab === "execution" && execution && (
        <ExecutionPanel execution={execution} />
      )}

      {activeTab === "analysis" && analysis && (
        <AnalysisPanel analysis={analysis} />
      )}
    </div>
  </div>
</div>
  );
}

export default App;