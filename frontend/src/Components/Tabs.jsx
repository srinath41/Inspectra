export default function Tabs({ activeTab, setActiveTab }) {
    return (
        <div className="flex border-b border-slate-800 text-sm">
            <button
                onClick={() => setActiveTab("execution")}
                className={`px-4 py-2 ${activeTab === "execution"
                        ? "border-b-2 border-white text-white"
                        : "text-gray-400"
                    }`}
            >
                Output
            </button>

            <button
                onClick={() => setActiveTab("analysis")}
                className={`px-4 py-2 ${activeTab === "analysis"
                        ? "border-b-2 border-white text-white"
                        : "text-gray-400"
                    }`}
            >
                Analysis
            </button>
        </div>
    );
}