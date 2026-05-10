"use client";

import { motion } from "framer-motion";
import { Code2, Zap, Shield, Bot, ArrowRight, GitFork, Star, GitBranch } from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: <Zap className="w-6 h-6 text-yellow-400" />,
    title: "Instant AI Reviews",
    desc: "Get blazing-fast code reviews powered by Groq's LLM inference — 10x faster than GPT-4.",
  },
  {
    icon: <Shield className="w-6 h-6 text-red-400" />,
    title: "Security Scanner",
    desc: "Detect SQL injections, exposed secrets, OWASP vulnerabilities, and dangerous APIs automatically.",
  },
  {
    icon: <Bot className="w-6 h-6 text-blue-400" />,
    title: "Repo Chatbot",
    desc: "Chat with your entire repository. Ask anything — architecture, auth flow, bottlenecks.",
  },
  {
    icon: <GitBranch className="w-6 h-6 text-green-400" />,
    title: "GitHub Integration",
    desc: "Connect your GitHub repos and trigger reviews on every push or pull request.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-white/5 bg-black/30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="w-7 h-7 text-primary" />
            <span className="text-xl font-bold text-white">CodeSight<span className="text-primary">AI</span></span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-gray-400 hover:text-white text-sm transition-colors">Sign In</Link>
            <Link href="/register" className="glass-button text-sm px-4 py-2">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-24 px-6 max-w-7xl mx-auto text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-full px-4 py-1.5 text-sm text-primary mb-6">
            <Star className="w-4 h-4" />
            <span>AI-Powered Code Intelligence</span>
          </div>
          <h1 className="text-6xl md:text-7xl font-extrabold mb-6 leading-tight">
            Review Code at
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400">
              the Speed of AI
            </span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            Detect bugs, vulnerabilities &amp; performance issues instantly. Generate docs, chat with your repo, and ship with confidence.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/register" className="glass-button flex items-center gap-2 px-6 py-3 text-base">
              Start for Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="#" className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg px-6 py-3 text-base transition-all">
              <GitFork className="w-5 h-5" />
              View on GitHub
            </Link>
          </div>
        </motion.div>

        {/* Animated hero preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3 }}
          className="mt-20 glass-panel p-1 max-w-4xl mx-auto"
        >
          <div className="rounded-lg overflow-hidden bg-[#0d1117]">
            <div className="flex items-center gap-1.5 px-4 py-3 border-b border-white/10">
              <div className="w-3 h-3 rounded-full bg-red-500/70" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
              <div className="w-3 h-3 rounded-full bg-green-500/70" />
              <span className="ml-3 text-xs text-gray-500">ai-review — auth.ts</span>
            </div>
            <div className="p-6 text-left font-mono text-sm space-y-1">
              <div><span className="text-purple-400">function </span><span className="text-blue-300">authenticateUser</span><span className="text-white">(token: string) {"{"}</span></div>
              <div className="pl-4 flex items-start gap-3">
                <span className="text-red-400 text-xs mt-0.5 shrink-0">⚠ CRITICAL</span>
                <span className="text-gray-500">{"// Token not validated against secret — JWT_SECRET missing"}</span>
              </div>
              <div className="pl-4"><span className="text-blue-400">const </span><span className="text-white">decoded = jwt.decode(token);</span></div>
              <div className="pl-4 bg-red-500/10 border-l-2 border-red-500 px-3 py-1 rounded-r text-red-300 text-xs">
                🤖 AI Suggestion: Use <code>jwt.verify(token, process.env.JWT_SECRET)</code> to validate signature integrity.
              </div>
              <div><span className="text-white">{"}"}</span></div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <h2 className="text-4xl font-bold text-center text-white mb-4">Everything You Need</h2>
        <p className="text-gray-400 text-center mb-14">Built for engineers who ship fast and care about quality</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="glass-panel p-6 hover:border-primary/30 transition-all group"
            >
              <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                {f.icon}
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 max-w-7xl mx-auto text-center">
        <div className="glass-panel p-16">
          <h2 className="text-5xl font-bold text-white mb-4">Ready to Ship Better Code?</h2>
          <p className="text-gray-400 mb-10 text-lg">Join teams using CodeSight AI to ship faster and safer.</p>
          <Link href="/register" className="glass-button inline-flex items-center gap-2 px-8 py-4 text-lg">
            Start for Free <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
