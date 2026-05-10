"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Users, UserPlus, Crown, User, Shield, Trash2, Mail } from "lucide-react";

const mockMembers = [
  { id: 1, name: "Aryan Sharma", email: "aryan@company.com", role: "owner", avatar: "A", joined: "Jan 2024" },
  { id: 2, name: "Priya Patel", email: "priya@company.com", role: "admin", avatar: "P", joined: "Feb 2024" },
  { id: 3, name: "James Chen", email: "james@company.com", role: "member", avatar: "J", joined: "Mar 2024" },
  { id: 4, name: "Sofia Russo", email: "sofia@company.com", role: "member", avatar: "S", joined: "Apr 2024" },
];

const roleConfig: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
  owner: { icon: <Crown className="w-3.5 h-3.5" />, color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30", label: "Owner" },
  admin: { icon: <Shield className="w-3.5 h-3.5" />, color: "text-blue-400 bg-blue-500/10 border-blue-500/30", label: "Admin" },
  member: { icon: <User className="w-3.5 h-3.5" />, color: "text-gray-400 bg-gray-500/10 border-gray-500/30", label: "Member" },
};

export default function TeamPage() {
  const [invite, setInvite] = useState("");
  const [members, setMembers] = useState(mockMembers);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold text-white">Team Workspace</h1>
        <p className="text-gray-400 mt-1">Manage members and collaborate on code reviews</p>
      </div>

      {/* Workspace card */}
      <div className="glass-panel p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-2xl font-bold text-white">M</div>
        <div>
          <h2 className="text-white font-bold text-lg">My Workspace</h2>
          <p className="text-gray-400 text-sm">{members.length} members · 12 repositories · Free plan</p>
        </div>
      </div>

      {/* Invite */}
      <div className="glass-panel p-5">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><UserPlus className="w-4 h-4 text-primary" />Invite Member</h3>
        <div className="flex gap-3">
          <input className="glass-input flex-1" placeholder="colleague@company.com" value={invite} onChange={(e) => setInvite(e.target.value)} />
          <button className="glass-button px-5" onClick={() => setInvite("")}>Send Invite</button>
        </div>
      </div>

      {/* Members list */}
      <div className="glass-panel p-5">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" />Members <span className="text-gray-500 font-normal">({members.length})</span>
        </h3>
        <div className="space-y-3">
          {members.map((m, i) => {
            const rc = roleConfig[m.role];
            return (
              <motion.div key={m.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors group">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white text-sm shrink-0">
                  {m.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm">{m.name}</p>
                  <p className="text-gray-500 text-xs flex items-center gap-1"><Mail className="w-3 h-3" />{m.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full border flex items-center gap-1 ${rc.color}`}>
                    {rc.icon}{rc.label}
                  </span>
                  {m.role !== "owner" && (
                    <button className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
