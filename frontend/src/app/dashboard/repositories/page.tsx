"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitBranch, Plus, Link as LinkIcon, Trash2, FolderGit2, ExternalLink, Search, Zap } from "lucide-react";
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
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newRepo, setNewRepo] = useState({ name: "", url: "" });
  const [isSyncing, setIsSyncing] = useState<string | null>(null);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";

  const fetchRepos = useCallback(async () => {
    try {
      const r = await fetch(`${API}/repositories`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await r.json();
      if (r.ok) setRepos(data);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchRepos();
  }, [fetchRepos]);

  const handleAddRepo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const r = await fetch(`${API}/repositories`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: newRepo.name, githubUrl: newRepo.url }),
      });
      if (r.ok) {
        setNewRepo({ name: "", url: "" });
        setIsAdding(false);
        fetchRepos();
      }
    } catch (err) {
      console.error("Add error:", err);
    }
  };

  const handleSync = async (id: string) => {
    setIsSyncing(id);
    try {
      await fetch(`${API}/repositories/${id}/sync`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      setTimeout(fetchRepos, 2000);
    } catch (err) {
      console.error("Sync error:", err);
    } finally {
      setTimeout(() => setIsSyncing(null), 3000);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this repository?")) return;
    try {
      const r = await fetch(`${API}/repositories/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (r.ok) setRepos((prev) => prev.filter((repo) => repo.id !== id));
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const filtered = repos.filter((r) => r.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Repositories</h1>
          <p className="text-gray-400 mt-1">Manage and sync your codebases</p>
        </div>
        <button onClick={() => setIsAdding(true)} className="glass-button flex items-center gap-2 px-5 py-2.5">
          <Plus className="w-4 h-4" /> Add Repository
        </button>
      </div>

      <div className="flex items-center gap-3 glass-panel px-4 py-2 max-w-md">
        <Search className="w-4 h-4 text-gray-500" />
        <input
          type="text"
          placeholder="Search repositories..."
          className="bg-transparent border-none text-sm text-white focus:outline-none w-full"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="glass-panel p-6 border-primary/30">
            <h3 className="text-white font-semibold mb-4">Add New Repository</h3>
            <form onSubmit={handleAddRepo} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider mb-1.5 block">Project Name</label>
                <input className="glass-input w-full" placeholder="e.g. backend-api" required
                  value={newRepo.name} onChange={(e) => setNewRepo({ ...newRepo, name: e.target.value })} />
              </div>
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider mb-1.5 block">GitHub URL</label>
                <input className="glass-input w-full" placeholder="https://github.com/user/repo" required
                  value={newRepo.url} onChange={(e) => setNewRepo({ ...newRepo, url: e.target.value })} />
              </div>
              <div className="md:col-span-2 flex justify-end gap-3 mt-2">
                <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">Cancel</button>
                <button type="submit" className="glass-button px-6 py-2">Create Repository</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-panel h-48 animate-pulse bg-white/5" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 border border-white/10 text-gray-600">
            <FolderGit2 className="w-8 h-8" />
          </div>
          <h3 className="text-white font-medium">No repositories found</h3>
          <p className="text-gray-500 text-sm mt-1">Add your first repository to start AI code reviews.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((repo) => (
            <motion.div key={repo.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="glass-panel p-5 flex flex-col h-full hover:border-white/20 transition-all group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <FolderGit2 className="w-5 h-5 text-blue-400" />
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => handleSync(repo.id)} disabled={isSyncing === repo.id}
                    className={`p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all ${isSyncing === repo.id ? "animate-spin text-primary" : ""}`}>
                    <Zap className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(repo.id)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/5 rounded-lg transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h3 className="text-white font-bold text-lg mb-1">{repo.name}</h3>
              <p className="text-gray-500 text-sm line-clamp-2 mb-4 flex-1">{repo.description || "No description provided."}</p>
              
              <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Files</span>
                    <span className="text-white font-mono text-sm">{repo.files_count || 0}</span>
                  </div>
                  <div className="w-px h-6 bg-white/10" />
                  <div className="flex flex-col">
                    <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Status</span>
                    <span className="text-green-400 text-sm flex items-center gap-1 capitalize">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]" />
                      {repo.status}
                    </span>
                  </div>
                </div>
                {repo.github_url && (
                  <a href={repo.github_url} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-white transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
