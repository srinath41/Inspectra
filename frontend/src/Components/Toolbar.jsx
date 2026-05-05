export default function Toolbar({ runCode, analyzeCode, loading, activeTab }) {
    return (
        <div className="flex gap-2">
            <button
                onClick={runCode}
                disabled={loading}
                className="px-3 py-1.5 bg-slate-800 rounded text-sm"
            >
                {loading && activeTab === "execution" ? "Running..." : "Run"}
            </button>

            <button
                onClick={analyzeCode}
                disabled={loading}
                className="px-3 py-1.5 bg-slate-800 rounded text-sm"
            >
                {loading && activeTab === "analysis" ? "Analyzing..." : "Analyze"}
            </button>
        </div>
    );
}