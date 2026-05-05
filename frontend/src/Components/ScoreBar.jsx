export default function ScoreBar({ score }) {
    return (
        <div className="flex items-center gap-2">
            <div className="w-24 h-2 bg-slate-800 rounded">
                <div
                    className="h-2 bg-white rounded"
                    style={{ width: `${score ?? 0}%` }}
                />
            </div>
            <span className="text-xs text-gray-400">
                {score ?? 0}/100
            </span>
        </div>
    );
}