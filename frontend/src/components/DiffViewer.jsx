import React, { useState } from 'react';
import { DiffEditor } from '@monaco-editor/react';
import { GitCompare, Copy, Check, ShieldCheck, ArrowRightLeft } from 'lucide-react';

export default function DiffViewer({ originalCode, patchedCode, language }) {
  const [copied, setCopied] = useState(false);
  const [inlineMode, setInlineMode] = useState(false);

  const handleCopy = () => {
    if (!patchedCode) return;
    navigator.clipboard.writeText(patchedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full rounded-xl border border-slate-800 bg-slate-950/70 overflow-hidden shadow-xl">
      {/* Panel Top Header */}
      <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <GitCompare className="w-4 h-4 text-emerald-400" />
          <span>Side-by-Side Vulnerability Patch Diff</span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> Patched & Refactored
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Toggle Inline/Split mode */}
          <button
            onClick={() => setInlineMode(!inlineMode)}
            className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1 bg-slate-800/80 px-2.5 py-1 rounded border border-slate-700 hover:bg-slate-700 transition"
          >
            <ArrowRightLeft className="w-3 h-3 text-cyan-400" />
            <span>{inlineMode ? 'Split View' : 'Inline View'}</span>
          </button>

          {/* Copy Patched Code */}
          <button
            onClick={handleCopy}
            className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 bg-emerald-950/50 border border-emerald-800/60 px-3 py-1 rounded font-medium hover:bg-emerald-900/50 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copy Patched Code</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editor Sub-header showing columns */}
      <div className="grid grid-cols-2 text-[11px] font-mono border-b border-slate-800/60 bg-slate-900/50 text-slate-400 px-4 py-1.5">
        <div className="flex items-center gap-1.5 text-rose-400">
          <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
          <span>Vulnerable Code (Original)</span>
        </div>
        <div className="flex items-center gap-1.5 text-emerald-400 pl-4 border-l border-slate-800/60">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
          <span>Secure Code (AutoPatched)</span>
        </div>
      </div>

      {/* Diff Editor Container */}
      <div className="flex-1 min-h-[380px] relative">
        <DiffEditor
          height="100%"
          language={language}
          original={originalCode}
          modified={patchedCode}
          theme="vs-dark"
          options={{
            fontSize: 13,
            fontFamily: "'Fira Code', monospace",
            renderSideBySide: !inlineMode,
            minimap: { enabled: false },
            readOnly: true,
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            padding: { top: 12, bottom: 12 }
          }}
        />
      </div>
    </div>
  );
}
