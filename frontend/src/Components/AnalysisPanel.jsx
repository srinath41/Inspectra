export default function AnalysisPanel({ analysis }) {
    return (
        <div className="space-y-6">
            <div>
                <div className="text-xs text-gray-500 mb-1">Issues</div>
                <ul className="list-disc ml-5">
                    {analysis.bugs.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
            </div>

            <div>
                <div className="text-xs text-gray-500 mb-1">Suggestions</div>
                <ul className="list-disc ml-5">
                    {analysis.optimizations.map((o, i) => <li key={i}>{o}</li>)}
                </ul>
            </div>

            <div>
                <div className="text-xs text-gray-500 mb-1">Explanation</div>
                <p>{analysis.explanation}</p>
            </div>
        </div>
    );
}