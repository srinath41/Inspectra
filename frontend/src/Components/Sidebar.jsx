import { useEffect, useState } from "react";
import { getHistory } from "../Services/CodeCrudService";

export default function Sidebar({ onSelectRun }) {
    const [runs, setRuns] = useState([]);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const data = await getHistory();
            setRuns(data);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="w-[20%] border-r border-slate-800 bg-slate-950 flex flex-col">

            <div className="px-4 py-2 text-xs uppercase text-gray-500 border-b border-slate-800">
                History
            </div>

            <div className="flex-1 overflow-y-auto">
                {runs.map((run) => (
                    <div
                        key={run.id}
                        onClick={() => onSelectRun(run)}
                        className="p-3 border-b border-slate-800 cursor-pointer hover:bg-slate-800"
                    >
                        <div className="text-xs text-gray-400 truncate">
                            {run.code.substring(0, 40)}
                        </div>

                        <div className="text-[10px] text-gray-500 mt-1">
                            {new Date(run.createdAt).toLocaleString()}
                        </div>
                    </div>
                ))}

                {runs.length === 0 && (
                    <div className="p-4 text-gray-500 text-sm">
                        No history yet
                    </div>
                )}
            </div>
        </div>
    );
}