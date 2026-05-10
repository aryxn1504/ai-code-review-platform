"use client";

import { motion } from "framer-motion";
import {
  GitBranch, Zap, AlertTriangle, Shield, TrendingUp, Clock,
  CheckCircle, XCircle, Activity,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar,
} from "recharts";

const statsCards = [
  { label: "Total Repositories", value: "12", icon: GitBranch, color: "blue", delta: "+2 this week" },
  { label: "AI Reviews Run", value: "48", icon: Zap, color: "yellow", delta: "+11 today" },
  { label: "Open Issues", value: "127", icon: AlertTriangle, color: "orange", delta: "23 critical" },
  { label: "Security Warnings", value: "8", icon: Shield, color: "red", delta: "3 new" },
];

const reviewActivity = [
  { day: "Mon", reviews: 4, issues: 18 },
  { day: "Tue", reviews: 7, issues: 31 },
  { day: "Wed", reviews: 5, issues: 22 },
  { day: "Thu", reviews: 12, issues: 45 },
  { day: "Fri", reviews: 9, issues: 38 },
  { day: "Sat", reviews: 6, issues: 24 },
  { day: "Sun", reviews: 5, issues: 17 },
];

const issueBreakdown = [
  { name: "Bugs", value: 42, color: "#ef4444" },
  { name: "Security", value: 23, color: "#f97316" },
  { name: "Performance", value: 31, color: "#eab308" },
  { name: "Style", value: 54, color: "#3b82f6" },
];

const recentReviews = [
  { repo: "api-gateway", branch: "feat/auth-refactor", status: "completed", issues: 12, time: "2 min ago", severity: "high" },
  { repo: "frontend-next", branch: "main", status: "completed", issues: 5, time: "14 min ago", severity: "medium" },
  { repo: "data-pipeline", branch: "develop", status: "in-progress", issues: 0, time: "Just now", severity: "low" },
  { repo: "user-service", branch: "fix/token-expiry", status: "completed", issues: 3, time: "1 hr ago", severity: "critical" },
];

const colorMap: Record<string, string> = {
  blue: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  yellow: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  orange: "text-orange-400 bg-orange-400/10 border-orange-400/20",
  red: "text-red-400 bg-red-400/10 border-red-400/20",
};

const severityBadge: Record<string, string> = {
  critical: "bg-red-500/20 text-red-400 border-red-500/30",
  high: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  low: "bg-green-500/20 text-green-400 border-green-500/30",
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 mt-1">Your AI code intelligence overview</p>
      </div>

      {/* Stats Grid */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {statsCards.map((card) => {
          const Icon = card.icon;
          return (
            <motion.div key={card.label} variants={item} className="glass-panel p-5 hover:border-white/20 transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-lg border flex items-center justify-center ${colorMap[card.color]}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs text-gray-500">{card.delta}</span>
              </div>
              <p className="text-3xl font-bold text-white">{card.value}</p>
              <p className="text-sm text-gray-400 mt-1">{card.label}</p>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-panel p-5 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-white font-semibold">Review Activity</h3>
              <p className="text-gray-500 text-xs mt-0.5">Weekly reviews and issues found</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-gray-400"><span className="w-3 h-3 rounded-full bg-blue-500 inline-block" />Reviews</span>
              <span className="flex items-center gap-1.5 text-gray-400"><span className="w-3 h-3 rounded-full bg-red-500 inline-block" />Issues</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={reviewActivity} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorReviews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorIssues" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" tick={{ fill: "#6b7280", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#6b7280", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#fff" }}
                itemStyle={{ color: "#9ca3af" }}
              />
              <Area type="monotone" dataKey="reviews" stroke="#3b82f6" fill="url(#colorReviews)" strokeWidth={2} />
              <Area type="monotone" dataKey="issues" stroke="#ef4444" fill="url(#colorIssues)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass-panel p-5"
        >
          <h3 className="text-white font-semibold mb-1">Issue Breakdown</h3>
          <p className="text-gray-500 text-xs mb-4">By category this week</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={issueBreakdown} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={4} dataKey="value">
                {issueBreakdown.map((entry, index) => (
                  <Cell key={index} fill={entry.color} strokeWidth={0} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#fff" }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {issueBreakdown.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: item.color }} />
                  <span className="text-gray-400">{item.name}</span>
                </div>
                <span className="text-white font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Reviews Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="glass-panel p-5"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-white font-semibold">Recent Reviews</h3>
            <p className="text-gray-500 text-xs mt-0.5">Latest AI scan results</p>
          </div>
          <button className="text-primary text-sm hover:underline">View all</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-500 text-xs border-b border-white/5">
                <th className="text-left pb-3 font-medium">Repository</th>
                <th className="text-left pb-3 font-medium">Branch</th>
                <th className="text-left pb-3 font-medium">Status</th>
                <th className="text-left pb-3 font-medium">Issues</th>
                <th className="text-left pb-3 font-medium">Severity</th>
                <th className="text-left pb-3 font-medium">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recentReviews.map((review, i) => (
                <tr key={i} className="hover:bg-white/2 transition-colors">
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <GitBranch className="w-4 h-4 text-gray-500" />
                      <span className="text-white font-medium">{review.repo}</span>
                    </div>
                  </td>
                  <td className="py-3 text-gray-400 font-mono text-xs">{review.branch}</td>
                  <td className="py-3">
                    {review.status === "completed" ? (
                      <span className="flex items-center gap-1 text-green-400 text-xs"><CheckCircle className="w-3.5 h-3.5" />Completed</span>
                    ) : (
                      <span className="flex items-center gap-1 text-blue-400 text-xs"><Activity className="w-3.5 h-3.5 animate-pulse" />In Progress</span>
                    )}
                  </td>
                  <td className="py-3 text-white font-medium">{review.issues}</td>
                  <td className="py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${severityBadge[review.severity]}`}>
                      {review.severity}
                    </span>
                  </td>
                  <td className="py-3 text-gray-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />{review.time}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
