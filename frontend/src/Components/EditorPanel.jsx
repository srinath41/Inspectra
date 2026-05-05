import Editor from "@monaco-editor/react";

export default function EditorPanel({ code, setCode }) {
    return (
        <div className="w-[65%] border-r border-slate-800 flex flex-col">
            <div className="px-4 py-2 bg-slate-950 text-xs uppercase text-gray-500">
                Editor
            </div>

            <div className="flex-1">
                <Editor
                    height="100%"
                    defaultLanguage="javascript"
                    value={code}
                    onChange={(value) => setCode(value)}
                    theme="vs-dark"
                />
            </div>
        </div>
    );
}