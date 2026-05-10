"use client";

import { motion } from "framer-motion";
import { ShieldAlert, ShieldCheck, AlertTriangle, Info, Lock, Database, Key, Globe } from "lucide-react";

const risks = [
  { id: 1, severity: "critical", title: "Unsanitized SQL Query", file: "db/queries.ts", line: 45, desc: "User input passed directly into SQL string. Vulnerable to SQL injection.", category: "SQL Injection" },
  { id: 2, severity: "high", title: "JWT Secret Exposed in Code", file: "config/auth.ts", line: 12, desc: "JWT_SECRET hardcoded as string literal instead of environment variable.", category: "Exposed Secret" },
  { id: 3, severity: "high", title: "Missing Rate Limiting", file: "routes/auth.ts", line: 8, desc: "Login endpoint has no rate limiting, vulnerable to brute force attacks.", category: "Insecure Auth" },
  { id: 4, severity: "medium", title: "Weak Password Policy", file: "controllers/user.ts", line: 67, desc: "No minimum password length or complexity requirements enforced.", category: "Insecure Auth" },
  { id: 5, severity: "low", title: "CORS Wildcard", file: "index.ts", line: 14, desc: "CORS is set to allow all origins (*). Restrict to known domains.", category: "Dangerous API" },
  { id: 6, severity: "info", title: "Deprecated Dependency", file: "package.json", line: 1, desc: "lodash@3.x is deprecated. Update to v4 for security patches.", category: "Dependency" },
];

const sevColor: Record<string, string> = {
  critical: "text-red-400 bg-red-500/10 border-red-500/30",
  high:     "text-orange-400 bg-orange-500/10 border-orange-500/30",
  medium:   "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
  low:      "text-blue-400 bg-blue-500/10 border-blue-500/30",
  info:     "text-gray-400 bg-gray-500/10 border-gray-500/30",
};

const catIcon: Record<string, React.ReactNode> = {
  "SQL Injection": <Database className="w-4 h-4" />,
  "Exposed Secret": <Key className="w-4 h-4" />,
  "Insecure Auth": <Lock className="w-4 h-4" />,
  "Dangerous API": <Globe className="w-4 h-4" />,
  "Dependency": <Info className="w-4 h-4" />,
};

export default function SecurityPage() {
  const score = 62;
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Security Scanner</h1>
        <p className="text-gray-400 mt-1">AI-powered vulnerability detection and risk scoring</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Score */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="glass-panel p-6 flex flex-col items-center justify-center text-center">
          <div className="relative w-36 h-36 mb-4">
            <svg className="rotate-[-90deg]" width="144" height="144" viewBox="0 0 144 144">
              <circle cx="72" cy="72" r="54" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
              <circle cx="72" cy="72" r="54" fill="none" stroke="#f97316" strokeWidth="12"
                strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
                style={{ transition: "stroke-dashoffset 1s ease" }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-orange-400">{score}</span>
              <span className="text-xs text-gray-500">Risk Score</span>
            </div>
          </div>
          <h3 className="text-white font-semibold text-lg">Medium Risk</h3>
          <p className="text-gray-400 text-sm mt-1">6 vulnerabilities found</p>
          <div className="grid grid-cols-3 gap-3 mt-5 w-full">
            {[["2", "Critical", "text-red-400"], ["2", "High", "text-orange-400"], ["2", "Other", "text-blue-400"]].map(([n, l, c]) => (
              <div key={l} className="glass-panel p-2 text-center">
                <div className={`text-xl font-bold ${c}`}>{n}</div>
                <div className="text-xs text-gray-500">{l}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Vulnerability list */}
        <div className="lg:col-span-2 space-y-3">
          {risks.map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`border rounded-xl p-4 hover:border-opacity-50 transition-all ${sevColor[r.severity]}`}>
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">{catIcon[r.category] || <AlertTriangle className="w-4 h-4" />}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-semibold text-sm">{r.title}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${sevColor[r.severity]}`}>{r.severity}</span>
                    <span className="text-xs text-gray-500">{r.category}</span>
                  </div>
                  <p className="text-xs text-gray-400 mb-2">{r.desc}</p>
                  <p className="text-xs font-mono text-gray-500">{r.file}:{r.line}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
