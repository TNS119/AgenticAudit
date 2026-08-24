import React from 'react';
import { X, History, ShieldAlert, ChevronRight, Clock } from 'lucide-react';

export default function HistoryDrawer({ isOpen, onClose, historyList, onSelectHistoryItem }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-md bg-slate-950 border-l border-slate-800 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-cyan-400" />
            <h2 className="text-sm font-bold text-white">Audit History & Logs</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* History Item List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {(!historyList || historyList.length === 0) ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No audit history recorded yet. Run an audit to save results here!
            </div>
          ) : (
            historyList.map((item, idx) => (
              <div
                key={item.id || idx}
                onClick={() => {
                  onSelectHistoryItem(item);
                  onClose();
                }}
                className="p-3.5 rounded-lg border border-slate-800 bg-slate-900/60 hover:bg-slate-800/60 hover:border-cyan-500/40 cursor-pointer transition group"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-white group-hover:text-cyan-400 transition flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
                    {item.vulnerability_type || item.summary?.vulnerabilityType || 'Security Audit'}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                    {item.severity_level || item.summary?.severity || 'HIGH'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    {item.created_at ? new Date(item.created_at).toLocaleTimeString() : 'Just now'}
                  </span>
                  <span className="text-slate-500 uppercase">{item.source_language || 'code'}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-cyan-400 transition" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
