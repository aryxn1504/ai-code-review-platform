"use client";

import { motion } from "framer-motion";
import { Settings, User, Key, Bell, Palette, Shield } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 mt-1">Manage your account preferences</p>
      </div>

      {[
        {
          icon: <User className="w-4 h-4 text-primary" />, title: "Profile",
          fields: [
            { label: "Full Name", placeholder: "Your name", type: "text" },
            { label: "Email", placeholder: "you@company.com", type: "email" },
          ]
        },
        {
          icon: <Key className="w-4 h-4 text-yellow-400" />, title: "API Keys",
          fields: [
            { label: "Groq API Key", placeholder: "gsk_...", type: "password" },
            { label: "GitHub Token", placeholder: "ghp_...", type: "password" },
          ]
        },
        {
          icon: <Bell className="w-4 h-4 text-purple-400" />, title: "Notifications",
          fields: []
        },
      ].map((section, i) => (
        <motion.div key={section.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
          className="glass-panel p-6">
          <h3 className="text-white font-semibold mb-5 flex items-center gap-2">{section.icon}{section.title}</h3>
          {section.fields.length > 0 ? (
            <div className="space-y-4">
              {section.fields.map((f) => (
                <div key={f.label}>
                  <label className="text-sm text-gray-300 mb-1.5 block">{f.label}</label>
                  <input type={f.type} className="glass-input w-full" placeholder={f.placeholder} />
                </div>
              ))}
              <button className="glass-button px-6 py-2 text-sm">Save Changes</button>
            </div>
          ) : (
            <div className="space-y-3">
              {["Review completed", "Security alert found", "Team invitation", "Weekly digest"].map((item) => (
                <div key={item} className="flex items-center justify-between">
                  <span className="text-gray-300 text-sm">{item}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-9 h-5 bg-gray-700 rounded-full peer peer-checked:bg-primary transition-colors" />
                    <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full peer-checked:translate-x-4 transition-transform" />
                  </label>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}
