import React, { useState } from 'react';
import { AnimatePresence, motion } from "motion/react";
import { FiFolder } from 'react-icons/fi';
import { RiRobot2Line, RiTerminalBoxLine } from 'react-icons/ri';

function ActivityIcon({ icon: Icon, label, active, onClick }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        onClick={onClick}
        aria-label={label}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors cursor-pointer"
      >
        {/* Active Pill Background */}
        <AnimatePresence>
          {active && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              className="absolute inset-0 rounded-xl bg-indigo-500/15 ring-1 ring-indigo-500/30"
            />
          )}
        </AnimatePresence>

        <Icon
          className={`relative z-10 text-[18px] transition-colors ${
            active ? "text-indigo-400" : "text-zinc-500 hover:text-zinc-200"
          }`}
        />

        {/* Active Side Stripe Indicator */}
        <AnimatePresence>
          {active && (
            <motion.div
              layoutId="activityIndicator"
              className="absolute left-0 top-2 bottom-2 w-[2.5px] rounded-r-full bg-indigo-500 shadow-sm shadow-indigo-500"
              transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
            />
          )}
        </AnimatePresence>

        {/* Floating Tooltip */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -4 }}
              transition={{ duration: 0.12 }}
              className="pointer-events-none absolute left-12 top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-[#16161c] px-2.5 py-1 text-[11px] font-semibold text-zinc-200 shadow-xl shadow-black/60"
            >
              {label}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

function ActivityBar({
  showAiChat,
  showExplorer,
  showTerminal,
  setShowAiChat,
  setShowExplorer,
  setShowTerminal,
}) {
  return (
    <div className="flex w-14 shrink-0 flex-col items-center gap-2 border-r border-white/[0.08] bg-[#0c0c10]/95 py-3.5 backdrop-blur-xl">
      {/* File Explorer Toggle */}
      <ActivityIcon
        icon={FiFolder}
        label="File Explorer"
        active={showExplorer}
        onClick={() => setShowExplorer((v) => !v)}
      />

      {/* AI Agent Chat Toggle */}
      <ActivityIcon
        icon={RiRobot2Line}
        label="AI Agent Chat"
        active={showAiChat}
        onClick={() => setShowAiChat((v) => !v)}
      />

      {/* Bottom Terminal Toggle */}
      <div className="mt-auto flex flex-col items-center gap-2">
        <div className="mb-1 h-px w-6 bg-white/[0.08]" />
        <ActivityIcon
          icon={RiTerminalBoxLine}
          label="Terminal Console"
          active={showTerminal}
          onClick={() => setShowTerminal((v) => !v)}
        />
      </div>
    </div>
  );
}

export default ActivityBar;
