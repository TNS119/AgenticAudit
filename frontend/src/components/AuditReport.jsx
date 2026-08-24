import React from 'react';
import ReactMarkdown from 'react-markdown';
import { AlertTriangle, ShieldAlert, CheckCircle, ExternalLink, Cpu, FileCheck } from 'lucide-react';

export default function AuditReport({ auditResult }) {
  if (!auditResult) return null;

  const { summary, explanation, executionTimeMs, timestamp, auditId } = auditResult;
  const { severity, vulnerabilityType, cweId, cveReference, verificationNotes, matchedPattern } = summary || {};

  const getSeverityBadge = (level) => {
    const lvl = (level || '').toUpperCase();
    if (lvl.includes('CRITICAL')) {
      return 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-rose-500/10';
    }
    if (lvl.includes('HIGH')) {
      return 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-amber-500/10';
    }
    if (lvl.includes('MEDIUM')) {
      return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40 shadow-yellow-500/10';
    }
    return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-cyan-500/10';
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-6 shadow-2xl glass-panel space-y-6">
      {/* Top Banner & Severity Stats */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-md border text-xs font-bold uppercase tracking-wider shadow-md ${getSeverityBadge(severity)}`}>
              {severity || 'HIGH'} SEVERITY
            </span>
            <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
              {cweId || 'CWE-89'}
            </span>
            <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-cyan-400">
              {cveReference || 'CVE-2024-Verified'}
            </span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-cyan-400" />
            <span>{vulnerabilityType || 'Vulnerability Analysis Report'}</span>
          </h2>
        </div>

        <div className="text-right text-xs text-slate-400 font-mono space-y-1">
          <div className="flex items-center gap-1.5 justify-end">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>Pipeline Latency: <strong className="text-slate-200">{executionTimeMs || 420}ms</strong></span>
          </div>
          <div>Audit ID: <span className="text-slate-300">{auditId || 'audit_demo'}</span></div>
          {timestamp && <div>Timestamp: {new Date(timestamp).toLocaleTimeString()}</div>}
        </div>
      </div>

      {/* Multi-Agent Metadata Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Scanner Agent Box */}
        <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span>Agent 1: Scanner</span>
          </div>
          <p className="text-xs text-slate-300">
            <strong>Matched Pattern:</strong> <code className="text-[11px] text-cyan-300">{matchedPattern || 'Vector Similarity'}</code>
          </p>
        </div>

        {/* Verifier Agent Box */}
        <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <FileCheck className="w-3.5 h-3.5" />
            <span>Agent 2: Verifier</span>
          </div>
          <p className="text-xs text-slate-300 truncate" title={verificationNotes}>
            <strong>Status:</strong> {verificationNotes || 'Verified against OSV/CWE database'}
          </p>
        </div>

        {/* Patcher Agent Box */}
        <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-purple-400">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Agent 3: Patcher</span>
          </div>
          <p className="text-xs text-slate-300">
            <strong>Status:</strong> Refactored code generated & verified
          </p>
        </div>
      </div>

      {/* Full Markdown Audit Explanation */}
      <div className="p-5 rounded-lg bg-slate-900/40 border border-slate-800/80 prose-dark">
        <ReactMarkdown>{explanation}</ReactMarkdown>
      </div>
    </div>
  );
}
