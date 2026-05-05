export default function ExecutionPanel({ execution }) {
    return (
        <div className="space-y-6">
            <div>
                <div className="text-xs text-gray-500 mb-1">Output</div>
                <pre className="bg-black p-3 text-green-400 text-xs">
                    {execution.output || "No output"}
                </pre>
            </div>

            <div>
                <div className="text-xs text-gray-500 mb-1">Errors</div>
                <pre className="bg-black p-3 text-red-400 text-xs">
                    {execution.error || "No errors"}
                </pre>
            </div>
        </div>
    );
}