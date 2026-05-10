"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap, Upload, AlertTriangle, ShieldAlert, TrendingDown,
  Lightbulb, ChevronDown, ChevronUp, Code, CheckCircle,
  FileCode, Loader2, Copy, Download,
} from "lucide-react";
import toast from "react-hot-toast";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

interface Issue {
  severity: "critical" | "high" | "medium" | "low" | "info";
  category: string;
  line?: number;
  title: string;
  description: string;
  suggestion: string;
  fixedCode?: string;
}
interface Metrics { maintainability: number; security: number; performance: number; readability: number; }
interface Report {
  summary: string;
  overallScore: number;
  issues: Issue[];
  metrics: Metrics;
  documentation?: string;
}

const severityConfig: Record<string, { color: string; icon: React.ReactNode }> = {
  critical: { color: "text-red-400 bg-red-500/10 border-red-500/30", icon: <ShieldAlert className="w-4 h-4" /> },
  high:     { color: "text-orange-400 bg-orange-500/10 border-orange-500/30", icon: <AlertTriangle className="w-4 h-4" /> },
  medium:   { color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30", icon: <AlertTriangle className="w-4 h-4" /> },
  low:      { color: "text-blue-400 bg-blue-500/10 border-blue-500/30", icon: <Lightbulb className="w-4 h-4" /> },
  info:     { color: "text-gray-400 bg-gray-500/10 border-gray-500/30", icon: <Lightbulb className="w-4 h-4" /> },
};

function ScoreRing({ score, label, color }: { score: number; label: string; color: string }) {
  const circumference = 2 * Math.PI * 28;
  const offset = circumference - (score / 100) * circumference;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-20 h-20">
        <svg className="rotate-[-90deg]" width="80" height="80" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="28" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
          <circle cx="40" cy="40" r="28" fill="none" stroke={color} strokeWidth="8"
            strokeDasharray={circumference} strokeDashoffset={offset}
            strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s ease" }} />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm">{score}</span>
      </div>
      <span className="text-xs text-gray-400">{label}</span>
    </div>
  );
}

function IssueCard({ issue }: { issue: Issue }) {
  const [open, setOpen] = useState(false);
  const cfg = severityConfig[issue.severity] || severityConfig.info;
  return (
    <div className={`border rounded-xl overflow-hidden transition-all ${cfg.color}`}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-3 p-4 text-left hover:bg-white/5">
        <span className="shrink-0">{cfg.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm">{issue.title}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full border ${cfg.color}`}>{issue.severity}</span>
            <span className="text-xs text-gray-500 capitalize">{issue.category}</span>
            {issue.line && <span className="text-xs text-gray-500">Line {issue.line}</span>}
          </div>
        </div>
        {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
            className="overflow-hidden border-t border-current/20">
            <div className="p-4 space-y-3 bg-black/30">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Problem</p>
                <p className="text-gray-300 text-sm">{issue.description}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Suggestion</p>
                <p className="text-gray-300 text-sm">{issue.suggestion}</p>
              </div>
              {issue.fixedCode && (
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Fixed Code</p>
                  <pre className="bg-[#0d1117] rounded-lg p-3 text-xs text-green-300 overflow-x-auto border border-white/10">
                    {issue.fixedCode}
                  </pre>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ReviewsPage() {
  const [code, setCode] = useState("");
  const [filename, setFilename] = useState("index.ts");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"issues" | "metrics" | "docs">("issues");
  const fileRef = useRef<HTMLInputElement>(null);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFilename(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => setCode(ev.target?.result as string);
    reader.readAsText(file);
  };

  const handleReview = async () => {
    if (!code.trim()) { setError("Paste some code or upload a file first."); return; }
    setError("");
    setLoading(true);
    setReport(null);
    try {
      const r = await fetch(`${API}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ code, filename }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Review failed");
      
      if (r.status === 202) {
        toast.success("Review added to queue. You will be notified when it's ready.");
        // We stay in loading state or show a 'queued' message
      } else {
        setReport(data.report);
        setTab("issues");
        setLoading(false);
      }
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const severityCounts = report?.issues.reduce((acc, i) => {
    acc[i.severity] = (acc[i.severity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">AI Code Review</h1>
        <p className="text-gray-400 mt-1">Paste or upload code to get an instant AI-powered review</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="glass-panel p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCode className="w-5 h-5 text-primary" />
              <input className="bg-transparent text-white text-sm font-mono border-b border-white/20 focus:outline-none focus:border-primary w-40"
                value={filename} onChange={(e) => setFilename(e.target.value)} />
            </div>
            <button onClick={() => fileRef.current?.click()}
              className="text-xs text-gray-400 hover:text-white flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 transition-colors">
              <Upload className="w-3.5 h-3.5" /> Upload File
            </button>
            <input ref={fileRef} type="file" className="hidden" accept=".ts,.tsx,.js,.jsx,.py,.go,.java,.rb,.php,.rs,.cpp,.c,.cs"
              onChange={handleFileUpload} />
          </div>

          <textarea
            className="w-full h-80 bg-[#0d1117] border border-white/10 rounded-lg p-4 text-sm font-mono text-gray-300 resize-none focus:outline-none focus:border-primary/50 placeholder-gray-600"
            placeholder={`// Paste your code here...\nfunction authenticate(token) {\n  const user = jwt.decode(token); // ← AI will catch issues like this\n  return user;\n}`}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
          />

          {error && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2">{error}</p>}

          <button onClick={handleReview} disabled={loading}
            className="glass-button w-full flex items-center justify-center gap-2 py-3">
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Analyzing with AI...</> : <><Zap className="w-4 h-4" />Run AI Review</>}
          </button>
        </div>

        {/* Results Panel */}
        <div className="glass-panel p-5 flex flex-col min-h-[500px]">
          {!report && !loading && (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                <Code className="w-8 h-8 text-primary/60" />
              </div>
              <h3 className="text-white font-medium mb-2">Ready to Review</h3>
              <p className="text-gray-500 text-sm max-w-xs">Paste your code and click <strong className="text-gray-300">Run AI Review</strong> to get instant feedback.</p>
            </div>
          )}

          {loading && (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <p className="text-white font-medium">AI is analyzing your code...</p>
              <p className="text-gray-500 text-sm">Checking for bugs, security issues, performance...</p>
            </div>
          )}

          {report && (
            <div className="flex flex-col gap-4 h-full">
              {/* Score header */}
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <span className="text-white font-semibold">Review Complete</span>
                  </div>
                  <p className="text-gray-400 text-xs">{report.issues.length} issues found</p>
                </div>
                <div className="text-right">
                  <div className={`text-4xl font-bold ${report.overallScore >= 80 ? "text-green-400" : report.overallScore >= 60 ? "text-yellow-400" : "text-red-400"}`}>
                    {report.overallScore}
                  </div>
                  <p className="text-gray-500 text-xs">Overall Score</p>
                </div>
              </div>

              {/* Summary */}
              <p className="text-gray-400 text-sm">{report.summary}</p>

              {/* Severity badges */}
              <div className="flex flex-wrap gap-2">
                {Object.entries(severityCounts).map(([sev, count]) => (
                  <span key={sev} className={`text-xs px-2.5 py-1 rounded-full border ${severityConfig[sev]?.color}`}>
                    {count} {sev}
                  </span>
                ))}
              </div>

              {/* Tabs */}
              <div className="flex gap-1 bg-white/5 rounded-lg p-1">
                {(["issues", "metrics", "docs"] as const).map((t) => (
                  <button key={t} onClick={() => setTab(t)}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md capitalize transition-all ${tab === t ? "bg-primary/20 text-primary" : "text-gray-400 hover:text-white"}`}>
                    {t}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {tab === "issues" && report.issues.map((issue, i) => <IssueCard key={i} issue={issue} />)}
                {tab === "metrics" && (
                  <div className="flex flex-wrap gap-6 justify-center py-4">
                    <ScoreRing score={report.metrics.maintainability} label="Maintainability" color="#3b82f6" />
                    <ScoreRing score={report.metrics.security} label="Security" color="#ef4444" />
                    <ScoreRing score={report.metrics.performance} label="Performance" color="#22c55e" />
                    <ScoreRing score={report.metrics.readability} label="Readability" color="#a855f7" />
                  </div>
                )}
                {tab === "docs" && report.documentation && (
                  <div className="bg-[#0d1117] border border-white/10 rounded-lg p-4">
                    <pre className="text-gray-300 text-xs whitespace-pre-wrap font-mono">{report.documentation}</pre>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
