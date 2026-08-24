import React from 'react';
import { ShieldAlert, Play, History, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { PRESETS } from '../constants/presets';

export default function Header({
  language,
  setLanguage,
  onSelectPreset,
  onAnalyze,
  isAnalyzing,
  onToggleHistory,
  historyCount = 0,
  backendConnected
}) {
  return (
    <header className="border-b border-slate-800/80 bg-slate-950/80 sticky top-0 z-40 backdrop-blur-md px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
      {/* Brand & Logo */}
      <div className="flex items-center gap-3">
        <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20">
          <ShieldAlert className="w-6 h-6 animate-pulse" />
          <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-slate-950" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Auto<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">Patch</span>
            </h1>
            <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              v1.0 DevSecOps
            </span>
          </div>
          <p className="text-xs text-slate-400">Multi-Agent AI Code Audit & Autonomous Vulnerability Patcher</p>
        </div>
      </div>

      {/* Controls & Actions */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Preset Selector */}
        <select
          onChange={(e) => {
            const index = e.target.value;
            if (index !== '') {
              onSelectPreset(PRESETS[index]);
              e.target.value = '';
            }
          }}
          defaultValue=""
          className="bg-slate-900/90 text-slate-300 text-xs border border-slate-800 rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500 cursor-pointer"
        >
          <option value="" disabled>⚡ Load Sample Vulnerability...</option>
          {PRESETS.map((preset, idx) => (
            <option key={idx} value={idx}>
              {preset.name}
            </option>
          ))}
        </select>

        {/* Language Selector */}
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="bg-slate-900/90 text-slate-300 text-xs border border-slate-800 rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500 cursor-pointer"
        >
          <option value="python">Python</option>
          <option value="javascript">JavaScript / Node</option>
          <option value="typescript">TypeScript</option>
          <option value="go">Go</option>
          <option value="java">Java</option>
          <option value="php">PHP</option>
          <option value="ruby">Ruby</option>
        </select>

        {/* History Button */}
        <button
          onClick={onToggleHistory}
          className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition"
        >
          <History className="w-4 h-4 text-cyan-400" />
          <span>History</span>
          {historyCount > 0 && (
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              {historyCount}
            </span>
          )}
        </button>

        {/* Execute Audit Button */}
        <button
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className={`inline-flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-semibold shadow-lg transition-all duration-200 ${
            isAnalyzing
              ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700'
              : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-500/20 hover:shadow-cyan-500/30 cursor-pointer active:scale-95'
          }`}
        >
          {isAnalyzing ? (
            <>
              <Sparkles className="w-4 h-4 animate-spin text-cyan-400" />
              <span>Auditing Pipeline...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>Audit & Patch Code</span>
            </>
          )}
        </button>

        {/* Connection Status */}
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 ml-1 border-l border-slate-800 pl-3">
          {backendConnected ? (
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" /> API Connected
            </span>
          ) : (
            <span className="flex items-center gap-1 text-amber-400 font-medium">
              <AlertCircle className="w-3.5 h-3.5" /> Standalone Mode
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
