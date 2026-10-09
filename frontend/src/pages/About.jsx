import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { FiCheck, FiCpu, FiShield, FiZap, FiCode, FiArrowRight } from 'react-icons/fi';
import { IoSparkles } from 'react-icons/io5';
import PublicLayout from '../components/PublicLayout';
import { NexCodeIcon } from '../components/NexCodeLogo';

function About() {
  const principles = [
    {
      title: 'Zero-Friction Engineering',
      desc: 'Setting up developer environments should take milliseconds, not hours. We believe development tools should be instantly accessible to everyone on any computer.',
      icon: FiZap,
    },
    {
      title: 'AI as an Amplification Partner',
      desc: 'Autonomous AI should not replace developers, but supercharge their creativity by taking care of repetitive scaffolding, syntax bugs, and setup chores.',
      icon: IoSparkles,
    },
    {
      title: 'True Code Ownership',
      desc: 'Your code is strictly yours. All project files and architectures created on NexCode belong 100% to you and are never used to train public third-party models.',
      icon: FiShield,
    },
    {
      title: 'Uncompromising Performance',
      desc: 'We combine Monaco editor mechanics with low-latency WebSocket terminals and microservice architecture to match or beat native desktop performance.',
      icon: FiCpu,
    },
  ];

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-indigo-500/20 bg-indigo-50/80 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-xs font-semibold mb-4">
            <NexCodeIcon size="xs" />
            <span>About NexCode</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-5">
            Empowering Developers to Build Without Boundaries
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            NexCode was conceived with a bold vision: to free developers from machine limitations, OS incompatibilities, and tedious environment setup by delivering a high-performance, AI-native cloud development workspace.
          </p>
        </div>

        {/* Story & Vision Box */}
        <div className="p-8 sm:p-12 rounded-3xl border border-slate-200/90 dark:border-white/[0.08] bg-white/80 dark:bg-[#0c0c14]/80 backdrop-blur-2xl mb-16 shadow-xs">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
            The Philosophy Behind NexCode
          </h2>

          <div className="space-y-4 text-slate-600 dark:text-slate-300 text-[14.5px] leading-relaxed">
            <p>
              Traditional software development has grown increasingly heavy. Between massive Node.js runtimes, package conflicts, multi-gigabyte editor binaries, and intricate virtualization setups, the simple act of coding a modern web idea often starts with hours of configuration.
            </p>
            <p>
              NexCode reimagines this equation. By running the Monaco editor engine inside modern browser sandboxes and connecting it to containerized terminals and autonomous AI models (DeepSeek & Claude), we provide software creators with an immediate, portable, and ultra-fast workspace.
            </p>
            <p>
              Whether you are testing a rapid prototype, learning modern JavaScript and React, or shipping full-stack features on the go, NexCode ensures your development stack is always ready in any browser window.
            </p>
          </div>
        </div>

        {/* Core Principles Grid */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white text-center mb-10">
            Our Core Principles
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {principles.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className="p-6 sm:p-7 rounded-3xl border border-slate-200/80 dark:border-white/[0.07] bg-white/60 dark:bg-white/[0.02] backdrop-blur-xl"
                >
                  <div className="h-10 w-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4">
                    <Icon className="text-lg" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                    {p.title}
                  </h3>
                  <p className="text-[13.5px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {p.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA Banner */}
        <div className="text-center p-8 sm:p-10 rounded-3xl border border-indigo-500/25 bg-gradient-to-r from-indigo-50/50 via-purple-50/40 to-white dark:from-indigo-950/20 dark:via-purple-950/20 dark:to-transparent">
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3">
            Experience the Cloud Workspace
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto mb-6">
            Join thousands of developers coding directly in their browser with instant AI suggestions.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-colors shadow-md shadow-indigo-600/25"
          >
            <span>Launch NexCode</span>
            <FiArrowRight />
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}

export default About;
