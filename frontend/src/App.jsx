import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import CodeInputPanel from './components/CodeInputPanel';
import DiffViewer from './components/DiffViewer';
import AuditReport from './components/AuditReport';
import HistoryDrawer from './components/HistoryDrawer';
import { PRESETS } from './constants/presets';
import { ShieldCheck, Sparkles, Terminal, Cpu, ArrowRight } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:5001';

export default function App() {
  const [code, setCode] = useState(PRESETS[0].code);
  const [language, setLanguage] = useState(PRESETS[0].language);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [auditResult, setAuditResult] = useState(null);
  const [historyList, setHistoryList] = useState([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [backendConnected, setBackendConnected] = useState(false);
  const [agentStep, setAgentStep] = useState(''); // 'scanning', 'verifying', 'patching'

  // Check backend health & fetch history on mount
  useEffect(() => {
    checkBackendHealth();
    fetchHistory();
  }, []);

  const checkBackendHealth = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/health`);
      if (res.ok) {
        setBackendConnected(true);
      }
    } catch {
      setBackendConnected(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/audit/history`);
      if (res.ok) {
        const data = await res.json();
        if (data.history) {
          setHistoryList(data.history);
        }
      }
    } catch (err) {
      console.warn('Could not fetch audit history:', err.message);
    }
  };

  const handleSelectPreset = (preset) => {
    setCode(preset.code);
    setLanguage(preset.language);
  };

  const handleAnalyze = async () => {
    if (!code.trim()) return;

    setIsAnalyzing(true);
    setAgentStep('Scanner Agent: Generating vector embeddings & scanning patterns...');

    try {
      // Simulate step progress for user visual clarity
      setTimeout(() => {
        setAgentStep('Verifier Agent: Cross-referencing OSV API & CVE registry...');
      }, 700);

      setTimeout(() => {
        setAgentStep('Patcher Agent: Synthesizing secure refactored code with Gemini 2.5 Flash...');
      }, 1500);

      const response = await fetch(`${API_BASE_URL}/api/v1/audit/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Server returned an error');
      }

      const data = await response.json();
      setAuditResult(data);
      fetchHistory();
    } catch (error) {
      console.error('Audit Error:', error);
      alert(`Audit failed: ${error.message}. Ensure backend is running at http://localhost:5000`);
    } finally {
      setIsAnalyzing(false);
      setAgentStep('');
    }
  };

  const handleSelectHistoryItem = (item) => {
    setCode(item.original_code || item.originalCode || '');
    setLanguage(item.source_language || 'python');
    setAuditResult({
      auditId: item.id,
      timestamp: item.created_at,
      executionTimeMs: item.execution_time_ms || 350,
      summary: {
        severity: item.severity_level,
        vulnerabilityType: item.vulnerability_type,
        cweId: item.cwe_id || 'CWE-89',
        cveReference: item.cve_reference,
        verificationNotes: 'Loaded from historical audit archive.'
      },
      originalCode: item.original_code,
      patchedCode: item.patched_code,
      explanation: item.explanation
    });
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <Header
        language={language}
        setLanguage={setLanguage}
        onSelectPreset={handleSelectPreset}
        onAnalyze={handleAnalyze}
        isAnalyzing={isAnalyzing}
        onToggleHistory={() => setIsHistoryOpen(true)}
        historyCount={historyList.length}
        backendConnected={backendConnected}
      />

      {/* Main Workspace */}
      <main className="flex-1 p-6 space-y-6 max-w-[1700px] w-full mx-auto">
        {/* Pipeline Step Loading Bar */}
        {isAnalyzing && (
          <div className="p-4 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 flex items-center justify-between shadow-lg agent-pulse">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 animate-spin text-cyan-400" />
              <span className="text-xs font-mono font-medium">{agentStep}</span>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded bg-cyan-900/50 text-cyan-300">
              Agent Pipeline Active
            </span>
          </div>
        )}

        {/* Top Grid: Source Code Input vs Patched Diff View */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[500px]">
          {/* Left Panel: Source Code Input */}
          <CodeInputPanel
            code={code}
            setCode={setCode}
            language={language}
          />

          {/* Right Panel: Side-by-Side Diff Viewer */}
          <DiffViewer
            originalCode={code}
            patchedCode={auditResult ? auditResult.patchedCode : '// Click "Audit & Patch Code" to generate side-by-side patch'}
            language={language}
          />
        </div>

        {/* Bottom Section: Audit Report */}
        {auditResult ? (
          <AuditReport auditResult={auditResult} />
        ) : (
          <div className="p-8 rounded-xl border border-dashed border-slate-800 bg-slate-950/40 text-center space-y-3">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-900 text-slate-400">
              <ShieldCheck className="w-6 h-6 text-cyan-400" />
            </div>
            <h3 className="text-sm font-semibold text-slate-300">Ready for Vulnerability Audit</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Select a sample vulnerability preset above or paste your own code snippet into the editor, then click <strong>Audit & Patch Code</strong> to execute the 3-agent pipeline.
            </p>
          </div>
        )}
      </main>

      {/* History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        historyList={historyList}
        onSelectHistoryItem={handleSelectHistoryItem}
      />
    </div>
  );
}
