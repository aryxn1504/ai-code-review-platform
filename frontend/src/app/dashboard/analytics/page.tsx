"use client";

import { motion } from "framer-motion";
import { BarChart2, TrendingUp, TrendingDown, Minus } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, RadarChart, PolarGrid,
  PolarAngleAxis, Radar,
} from "recharts";

const weekly = [
  { week: "W1", score: 52, issues: 34 },
  { week: "W2", score: 58, issues: 28 },
  { week: "W3", score: 61, issues: 22 },
  { week: "W4", score: 74, issues: 15 },
  { week: "W5", score: 70, issues: 19 },
  { week: "W6", score: 78, issues: 11 },
];

const repoMetrics = [
  { name: "api-gateway", score: 78 },
  { name: "frontend-next", score: 88 },
  { name: "data-pipeline", score: 61 },
  { name: "user-service", score: 72 },
  { name: "auth-service", score: 85 },
];

const radarData = [
  { metric: "Maintainability", value: 72 },
  { metric: "Security", value: 64 },
  { metric: "Performance", value: 81 },
  { metric: "Readability", value: 77 },
  { metric: "Testability", value: 58 },
  { metric: "Reliability", value: 69 },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Analytics</h1>
        <p className="text-gray-400 mt-1">Code quality trends and metrics over time</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: "Avg Code Score", value: "74", trend: "+6 pts", up: true },
          { label: "Issues Fixed", value: "89", trend: "+12 this week", up: true },
          { label: "Critical Open", value: "4", trend: "-2 today", up: true },
          { label: "Reviews Ran", value: "48", trend: "+11 today", up: true },
        ].map((k) => (
          <motion.div key={k.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="glass-panel p-5">
            <p className="text-3xl font-bold text-white">{k.value}</p>
            <p className="text-sm text-gray-400 mt-1">{k.label}</p>
            <div className={`flex items-center gap-1 mt-2 text-xs ${k.up ? "text-green-400" : "text-red-400"}`}>
              {k.up ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {k.trend}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score trend */}
        <div className="glass-panel p-5">
          <h3 className="text-white font-semibold mb-1">Code Quality Score Trend</h3>
          <p className="text-gray-500 text-xs mb-4">Weekly average across all repositories</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={weekly}>
              <defs>
                <linearGradient id="gs" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="week" tick={{ fill: "#6b7280", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[40, 100]} tick={{ fill: "#6b7280", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#fff" }} />
              <Area type="monotone" dataKey="score" stroke="#3b82f6" fill="url(#gs)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Radar */}
        <div className="glass-panel p-5">
          <h3 className="text-white font-semibold mb-1">Quality Dimensions</h3>
          <p className="text-gray-500 text-xs mb-4">Multi-axis code quality radar</p>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: "#6b7280", fontSize: 11 }} />
              <Radar dataKey="value" stroke="#a855f7" fill="#a855f7" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Per-repo bar chart */}
        <div className="glass-panel p-5 lg:col-span-2">
          <h3 className="text-white font-semibold mb-1">Score by Repository</h3>
          <p className="text-gray-500 text-xs mb-4">Latest review score for each repo</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={repoMetrics} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: "#6b7280", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#9ca3af", fontSize: 12 }} axisLine={false} tickLine={false} width={100} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#fff" }} />
              <Bar dataKey="score" fill="#3b82f6" radius={[0, 4, 4, 0]} maxBarSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
