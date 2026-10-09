import React from 'react';
import { useSelector } from 'react-redux';
import { motion } from "motion/react";
import { FiArrowLeft, FiFolder, FiEye, FiCode } from 'react-icons/fi';
import { IoSparkles } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import { NexCodeIcon } from './NexCodeLogo';

function TopBar({ showPreview, setShowPreview }) {
  const { currentProject } = useSelector((state) => state.project);
  const navigate = useNavigate();

  return (
    <header className="relative z-30 flex h-12 w-full shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#0c0c10]/95 px-3 sm:px-4 backdrop-blur-xl">
      {/* Left: Brand + Back to Dashboard + Project Title */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
        <button
          onClick={() => navigate("/dashboard")}
          title="Back to Dashboard"
          className="flex h-7.5 w-7.5 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer shrink-0"
        >
          <FiArrowLeft className="text-xs" />
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <NexCodeIcon size="sm" />
          <span className="hidden font-bold tracking-tight text-white text-[13.5px] sm:inline">
            Nex<span className="text-indigo-400">Code</span>
          </span>
        </div>

        <div className="h-3.5 w-px bg-white/10 hidden sm:block" />

        {/* Current Project Name Tag */}
        <div className="flex items-center gap-2 rounded-lg bg-white/[0.03] px-2.5 py-1 text-zinc-300 ring-1 ring-white/5 min-w-0">
          <FiFolder className="text-[13px] text-indigo-400 shrink-0" />
          <span className="max-w-[140px] sm:max-w-[240px] truncate text-xs font-semibold">
            {currentProject?.name || "Project Workspace"}
          </span>
        </div>
      </div>

      {/* Right Controls: Mode Toggle (Editor vs Preview) */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center rounded-lg border border-white/10 bg-white/[0.03] p-0.5">
          <button
            onClick={() => setShowPreview?.(false)}
            className={`relative flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
              !showPreview
                ? "text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {!showPreview && (
              <motion.div
                layoutId="topbarViewPill"
                className="absolute inset-0 rounded-md bg-gradient-to-b from-indigo-600 to-indigo-700 shadow-xs"
                transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
              />
            )}
            <FiCode className="relative z-10 text-xs" />
            <span className="relative z-10 hidden sm:inline">Editor</span>
          </button>

          <button
            onClick={() => setShowPreview?.(true)}
            className={`relative flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
              showPreview
                ? "text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {showPreview && (
              <motion.div
                layoutId="topbarViewPill"
                className="absolute inset-0 rounded-md bg-gradient-to-b from-indigo-600 to-indigo-700 shadow-xs"
                transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
              />
            )}
            <FiEye className="relative z-10 text-xs" />
            <span className="relative z-10 hidden sm:inline">Preview</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default TopBar;
