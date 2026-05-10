"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitBranch, Plus, Link as LinkIcon, Trash2, Github, FolderGit2, ExternalLink, Search, Zap } from "lucide-react";
import Link from "next/link";

interface Repository {
  id: string;
  name: string;
  description?: string;
  github_url?: string;
  status: string;
  files_count?: number;
  last_synced_at?: string;
  created_at: string;
}

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function RepositoriesPage() {
  const [repos, setRepos] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", description: "", github_url: "" });
  const [submitting, setSubmitting] = useState(false);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";

  const fetchRepos = useCallback(async () => {
    if (!token) return;
    try {
      const r = await fetch(`${API}/repositories`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await r.json();
      setRepos(Array.isArray(data) ? data : []);
    } catch { setRepos([]); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { fetchRepos(); }, [fetchRepos]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const r = await fetch(`${API}/repositories`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      if (r.ok) {
        setShowAdd(false);
        setForm({ name: "", description: "", github_url: "" });
        fetchRepos();
      }
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id: string) => {
    await fetch(`${API}/repositories/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    setRepos((p) => p.filter((r) => r.id !== id));
  };

  const handleSync = async (id: string) => {
    try {
      const r = await fetch(`${API}/repositories/${id}/sync`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (r.ok) {
        setRepos((p) => p.map((repo) => repo.id === id ? { ...repo, status: 'syncing' } : repo));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = repos.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Repositories</h1>
          <p className="text-gray-400 mt-1">Connect and manage your code repositories</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="glass-button flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Repository
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          className="glass-input w-full pl-10"
          placeholder="Search repositories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-panel p-6 animate-pulse h-44">
              <div className="h-4 bg-white/10 rounded w-3/4 mb-3" />
              <div className="h-3 bg-white/5 rounded w-full mb-2" />
              <div className="h-3 bg-white/5 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel p-16 text-center">
          <FolderGit2 className="w-14 h-14 text-gray-600 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-lg mb-2">No repositories yet</h3>
          <p className="text-gray-500 text-sm mb-6">Add your first repository to start AI code reviews</p>
          <button onClick={() => setShowAdd(true)} className="glass-button inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Repository
          </button>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map((repo) => (
              <motion.div
                key={repo.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="glass-panel p-5 hover:border-primary/30 transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 bg-primary/10 rounded-lg border border-primary/20 flex items-center justify-center">
                      {repo.github_url ? <Github className="w-5 h-5 text-primary" /> : <FolderGit2 className="w-5 h-5 text-primary" />}
                    </div>
                  <div>
                    <h3 className="text-white font-semibold text-sm">{repo.name}</h3>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${
                        repo.status === 'syncing' ? 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10 animate-pulse' :
                        repo.status === 'error' ? 'text-red-400 border-red-500/30 bg-red-500/10' :
                        'text-green-400 border-green-500/30 bg-green-500/10'
                      }`}>
                        {repo.status}
                      </span>
                      {repo.files_count !== undefined && repo.files_count > 0 && (
                        <span className="text-[10px] text-gray-500">{repo.files_count} files</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {repo.github_url && repo.status !== 'syncing' && (
                    <button onClick={() => handleSync(repo.id)} className="text-gray-500 hover:text-primary transition-colors">
                      <Zap className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button onClick={() => handleDelete(repo.id)} className="text-gray-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {repo.description && (
                <p className="text-gray-400 text-xs mb-3 line-clamp-2">{repo.description}</p>
              )}

              {repo.github_url && (
                <a href={repo.github_url} target="_blank" rel="noopener noreferrer"
                  className="text-primary text-xs flex items-center gap-1 hover:underline mb-3">
                  <LinkIcon className="w-3 h-3" /> {repo.github_url.replace("https://github.com/", "")}
                </a>
              )}

              <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-gray-600 text-[10px]">
                    Created: {new Date(repo.created_at).toLocaleDateString()}
                  </span>
                  {repo.last_synced_at && (
                    <span className="text-gray-600 text-[10px]">
                      Synced: {new Date(repo.last_synced_at).toLocaleTimeString()}
                    </span>
                  )}
                </div>
                <Link
                  href={`/dashboard/reviews?repo=${repo.id}`}
                  className="text-xs text-primary hover:underline flex items-center gap-1"
                >
                  Run Review <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={(e) => e.target === e.currentTarget && setShowAdd(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel p-8 w-full max-w-lg"
            >
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-primary" /> Add Repository
              </h2>
              <form onSubmit={handleAdd} className="space-y-4">
                <div>
                  <label className="text-sm text-gray-300 mb-1.5 block">Repository Name *</label>
                  <input className="glass-input w-full" placeholder="e.g. my-api-service" required
                    value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm text-gray-300 mb-1.5 block">Description</label>
                  <textarea className="glass-input w-full resize-none" rows={3} placeholder="What does this repo do?"
                    value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm text-gray-300 mb-1.5 block">GitHub URL (optional)</label>
                  <input className="glass-input w-full" placeholder="https://github.com/username/repo"
                    value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={submitting} className="glass-button flex-1">
                    {submitting ? "Adding..." : "Add Repository"}
                  </button>
                  <button type="button" onClick={() => setShowAdd(false)}
                    className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg px-4 py-2 transition-all">
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
