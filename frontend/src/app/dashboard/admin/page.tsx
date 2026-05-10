"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Users, GitBranch, Zap, Clock, CheckCircle, XCircle, Shield } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

interface AdminStats {
  stats: { totalUsers: number; totalRepositories: number; totalReviews: number; pendingReviews: number };
  recentUsers: { id: string; email: string; name: string; role: string; created_at: string }[];
  recentReviews: { id: string; repo_name: string; status: string; issues_found: number; created_at: string }[];
}

type StatKey = keyof AdminStats["stats"];

const cards: { key: StatKey; label: string; icon: any; color: string }[] = [
  { key: "totalUsers", label: "Total Users", icon: Users, color: "blue" },
  { key: "totalRepositories", label: "Repositories", icon: GitBranch, color: "purple" },
  { key: "totalReviews", label: "AI Reviews", icon: Zap, color: "yellow" },
  { key: "pendingReviews", label: "In Progress", icon: Clock, color: "orange" },
];

const colorCls: Record<string, string> = {
  blue: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  purple: "text-purple-400 bg-purple-400/10 border-purple-400/20",
  yellow: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  orange: "text-orange-400 bg-orange-400/10 border-orange-400/20",
};

export default function AdminPage() {
  const [data, setData] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";

  const fetchStats = useCallback(() => {
    if (!token) return;
    fetch(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const stats = data?.stats || { totalUsers: 0, totalRepositories: 0, totalReviews: 0, pendingReviews: 0 };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="w-7 h-7 text-primary" />
        <div>
          <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
          <p className="text-gray-400 mt-0.5">System metrics and user management</p>
        </div>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c, i) => {
          const Icon = c.icon;
          const value = stats[c.key] ?? 0;
          return (
            <motion.div key={c.key} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }} className="glass-panel p-5">
              <div className={`w-10 h-10 rounded-lg border flex items-center justify-center mb-4 ${colorCls[c.color]}`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-3xl font-bold text-white">{loading ? "—" : value}</p>
              <p className="text-sm text-gray-400 mt-1">{c.label}</p>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="glass-panel p-5">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" /> Recent Users
          </h3>
          {loading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 bg-white/5 rounded-lg animate-pulse" />
            ))}</div>
          ) : (data?.recentUsers || []).length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-6">No users yet</p>
          ) : (
            <div className="space-y-2">
              {(data?.recentUsers || []).map((u) => (
                <div key={u.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {(u.name || u.email)[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{u.name || "—"}</p>
                    <p className="text-gray-500 text-xs truncate">{u.email}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${
                    u.role === "admin" ? "text-blue-400 bg-blue-500/10 border-blue-500/30" : "text-gray-400 bg-gray-500/10 border-gray-500/30"
                  }`}>{u.role}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="glass-panel p-5">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4 text-yellow-400" /> Recent Reviews
          </h3>
          {loading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 bg-white/5 rounded-lg animate-pulse" />
            ))}</div>
          ) : (data?.recentReviews || []).length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-6">No reviews yet</p>
          ) : (
            <div className="space-y-2">
              {(data?.recentReviews || []).map((r) => (
                <div key={r.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                  {r.status === "completed" ? (
                    <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                  ) : r.status === "failed" ? (
                    <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                  ) : (
                    <Clock className="w-4 h-4 text-yellow-400 shrink-0 animate-pulse" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{r.repo_name || "Ad-hoc review"}</p>
                    <p className="text-gray-500 text-xs">{new Date(r.created_at).toLocaleString()}</p>
                  </div>
                  <span className="text-xs text-gray-400">{r.issues_found} issues</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
