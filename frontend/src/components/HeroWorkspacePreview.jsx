import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FiCode, FiEye, FiTerminal, FiFolder, FiFile, FiCheck, FiCpu } from 'react-icons/fi';
import { IoSparkles } from 'react-icons/io5';
import { NexCodeIcon } from './NexCodeLogo';

function HeroWorkspacePreview() {
  const [activeTab, setActiveTab] = useState('editor'); // 'editor' | 'preview' | 'terminal'
  const [counter, setCounter] = useState(42);

  return (
    <div className="relative mx-auto w-full max-w-5xl rounded-2xl md:rounded-3xl border border-slate-200/90 dark:border-white/[0.1] bg-white/90 dark:bg-[#0c0c14]/90 shadow-2xl shadow-indigo-950/15 dark:shadow-black/80 backdrop-blur-2xl overflow-hidden transition-all duration-300">
      {/* Top Window Titlebar */}
      <div className="flex h-11 items-center justify-between border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-100/70 dark:bg-[#11111c]/80 px-4">
        {/* Window controls */}
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-red-500/80" />
          <div className="h-3 w-3 rounded-full bg-amber-500/80" />
          <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
          <span className="hidden sm:inline-block text-[11px] font-mono text-slate-400 dark:text-slate-500 ml-2">
            workspace-nexcode-ai
          </span>
        </div>

        {/* Tab Switcher Pills */}
        <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 dark:bg-white/[0.06] p-0.5 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('editor')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
              activeTab === 'editor'
                ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <FiCode className="text-[12px]" />
            <span>Editor</span>
          </button>

          <button
            onClick={() => setActiveTab('preview')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
              activeTab === 'preview'
                ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <FiEye className="text-[12px]" />
            <span>Live Sandbox</span>
          </button>

          <button
            onClick={() => setActiveTab('terminal')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
              activeTab === 'terminal'
                ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <FiTerminal className="text-[12px]" />
            <span className="hidden sm:inline">Terminal</span>
          </button>
        </div>

        {/* Status Pill */}
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="hidden sm:inline">HMR Connected</span>
        </div>
      </div>

      {/* Main Workspace Frame */}
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[380px] sm:min-h-[440px] font-mono text-[13px]">
        {/* Left Mini Explorer (Hidden on small mobile) */}
        <div className="hidden md:block md:col-span-3 border-r border-slate-200/80 dark:border-white/[0.08] bg-slate-50/50 dark:bg-[#090910]/60 p-3 select-none">
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5 px-2">
            Files
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 px-2 py-1 text-slate-600 dark:text-slate-300">
              <FiFolder className="text-amber-500 text-xs shrink-0" />
              <span className="text-xs">src</span>
            </div>
            <div className="pl-4 space-y-1">
              <div
                onClick={() => setActiveTab('editor')}
                className={`flex items-center gap-2 px-2 py-1 rounded-lg text-xs cursor-pointer ${
                  activeTab === 'editor'
                    ? 'bg-indigo-50 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                }`}
              >
                <FiFile className="text-sky-400 text-xs shrink-0" />
                <span>App.jsx</span>
              </div>
              <div className="flex items-center gap-2 px-2 py-1 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04] rounded-lg text-xs cursor-pointer">
                <FiFile className="text-emerald-400 text-xs shrink-0" />
                <span>index.css</span>
              </div>
            </div>
            <div className="flex items-center gap-2 px-2 py-1 text-slate-500 dark:text-slate-400 text-xs">
              <FiFile className="text-amber-400 text-xs shrink-0" />
              <span>package.json</span>
            </div>
          </div>

          {/* AI Status Card */}
          <div className="mt-8 p-3 rounded-xl border border-indigo-500/20 bg-indigo-50/70 dark:bg-indigo-950/20 text-left">
            <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-semibold text-[11px] mb-1">
              <IoSparkles className="text-xs" />
              <span>AI Agent Online</span>
            </div>
            <p className="text-[10.5px] leading-tight text-slate-500 dark:text-slate-400">
              Model: DeepSeek & Claude v3
            </p>
          </div>
        </div>

        {/* Center / Right Content Area (Dynamic based on Tab) */}
        <div className="md:col-span-9 bg-slate-950 text-slate-200 p-4 sm:p-5 overflow-x-auto relative flex flex-col justify-between">
          <AnimatePresence mode="wait">
            {activeTab === 'editor' && (
              <motion.div
                key="editor"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-1.5 leading-relaxed"
              >
                <div className="flex items-center gap-3 text-slate-500">
                  <span className="w-5 text-right select-none text-[11px]">1</span>
                  <span><span className="text-purple-400">import</span> React, &#123; useState &#125; <span className="text-purple-400">from</span> <span className="text-emerald-300">'react'</span>;</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500">
                  <span className="w-5 text-right select-none text-[11px]">2</span>
                  <span><span className="text-purple-400">import</span> &#123; IoSparkles &#125; <span className="text-purple-400">from</span> <span className="text-emerald-300">'react-icons/io5'</span>;</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500">
                  <span className="w-5 text-right select-none text-[11px]">3</span>
                  <span className="text-slate-600">// Autonomous Cloud IDE Component</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500">
                  <span className="w-5 text-right select-none text-[11px]">4</span>
                  <span><span className="text-blue-400">export default function</span> <span className="text-amber-300">NexCodeApp</span>() &#123;</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500">
                  <span className="w-5 text-right select-none text-[11px]">5</span>
                  <span className="pl-4"><span className="text-blue-400">const</span> [speed, setSpeed] = <span className="text-yellow-300">useState</span>(<span className="text-orange-300">'instant'</span>);</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500">
                  <span className="w-5 text-right select-none text-[11px]">6</span>
                  <span className="pl-4"><span className="text-purple-400">return</span> (</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500">
                  <span className="w-5 text-right select-none text-[11px]">7</span>
                  <span className="pl-8 text-sky-300">&lt;<span className="text-red-400">div</span> <span className="text-amber-200">className</span>=<span className="text-emerald-300">"cloud-sandbox p-6 rounded-2xl"</span>&gt;</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500">
                  <span className="w-5 text-right select-none text-[11px]">8</span>
                  <span className="pl-12 text-sky-300">&lt;<span className="text-red-400">h1</span>&gt;Ship with Zero Latency&lt;/<span className="text-red-400">h1</span>&gt;</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500">
                  <span className="w-5 text-right select-none text-[11px]">9</span>
                  <span className="pl-8 text-sky-300">&lt;/<span className="text-red-400">div</span>&gt;</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500">
                  <span className="w-5 text-right select-none text-[11px]">10</span>
                  <span className="pl-4">);</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500">
                  <span className="w-5 text-right select-none text-[11px]">11</span>
                  <span>&#125;</span>
                </div>

                {/* AI Floating Suggestion Card */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mt-6 rounded-xl border border-indigo-500/40 bg-gradient-to-r from-indigo-950/80 to-purple-950/80 p-3.5 backdrop-blur-xl shadow-lg shadow-indigo-900/30 font-sans"
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="flex items-center gap-1.5 font-semibold text-indigo-300">
                      <IoSparkles className="text-cyan-300" />
                      NexCode AI Copilot
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">DeepSeek-Coder</span>
                  </div>
                  <p className="text-xs text-slate-200 font-mono">
                    💡 Added automatic real-time preview sync with Vite WebSocket and containerized terminal.
                  </p>
                </motion.div>
              </motion.div>
            )}

            {activeTab === 'preview' && (
              <motion.div
                key="preview"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center p-6 text-center font-sans"
              >
                <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
                  <NexCodeIcon size="lg" className="mx-auto mb-3" />
                  <h4 className="text-base font-bold text-white mb-1">Interactive Sandbox</h4>
                  <p className="text-xs text-slate-400 mb-4">
                    Rendered inside the live browser container with 0ms reload latency.
                  </p>

                  <div className="flex items-center justify-center gap-3">
                    <button
                      onClick={() => setCounter(c => c + 1)}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors cursor-pointer"
                    >
                      Clicks: {counter}
                    </button>
                    <button
                      onClick={() => setCounter(0)}
                      className="px-3 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white text-xs transition-colors cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'terminal' && (
              <motion.div
                key="terminal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-1.5 text-xs text-slate-300 font-mono"
              >
                <p className="text-emerald-400">$ nexcode dev --turbo</p>
                <p className="text-slate-400">[info] Connecting to cloud container sandbox...</p>
                <p className="text-cyan-400">[ready] Vite v8.2.1 running at http://localhost:5173/</p>
                <p className="text-slate-400">[ws] Low-latency WebSocket terminal bridge active</p>
                <p className="text-emerald-400">[ai] DeepSeek & Claude agent routing enabled</p>
                <p className="text-slate-500 pt-2 animate-pulse">&gt; waiting for user keystrokes_</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Bar inside frame */}
          <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <FiCpu className="text-indigo-400" />
              <span>Cloud Microservice VM: Active</span>
            </span>
            <span className="hidden sm:inline text-slate-500 font-mono">UTF-8 | LF | JavaScript JSX</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroWorkspacePreview;
