import React from 'react';
import Editor from '@monaco-editor/react';
import { Code2, FileCode, Terminal } from 'lucide-react';

export default function CodeInputPanel({ code, setCode, language }) {
  return (
    <div className="flex flex-col h-full rounded-xl border border-slate-800 bg-slate-950/70 overflow-hidden shadow-xl">
      {/* Panel Top Header */}
      <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <FileCode className="w-4 h-4 text-cyan-400" />
          <span>Source Code Input</span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
            {language}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <Terminal className="w-3.5 h-3.5 text-slate-500" />
          <span>Paste code or select preset</span>
        </div>
      </div>

      {/* Editor Container */}
      <div className="flex-1 min-h-[350px] relative">
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={(val) => setCode(val || '')}
          theme="vs-dark"
          options={{
            fontSize: 13,
            fontFamily: "'Fira Code', monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            tabSize: 2,
            padding: { top: 12, bottom: 12 },
            renderLineHighlight: 'all',
            smoothScrolling: true
          }}
        />
      </div>
    </div>
  );
}
