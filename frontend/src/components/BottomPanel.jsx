import React from 'react';
import { motion } from "motion/react";
import { RiTerminalBoxLine } from 'react-icons/ri';
import { FiX } from 'react-icons/fi';
import Terminal from './Terminal';
import { useSelector } from 'react-redux';

function BottomPanel({ projectId, onClose }) {
  const { currentProject } = useSelector((state) => state.project);
  const { userData } = useSelector((state) => state.user);

  const resolvedProjectId = projectId || currentProject?._id;
  const resolvedUserId = currentProject?.owner || userData?._id || userData?.uid;

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 260, opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="flex shrink-0 flex-col overflow-hidden border-t border-white/[0.08] bg-[#0c0c10]"
    >
      {/* Terminal Title Bar */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-white/[0.08] px-3.5 bg-[#0a0a0e]">
        <div className="flex items-center gap-2">
          <RiTerminalBoxLine className="text-sm text-indigo-400" />
          <span className="text-[11px] font-bold tracking-wider uppercase text-zinc-300">
            Integrated Web Terminal
          </span>
        </div>

        <button
          onClick={onClose}
          title="Close terminal panel"
          className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-500 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <FiX className="text-xs" />
        </button>
      </div>

      {/* Terminal Display */}
      <div className="min-h-0 flex-1">
        {resolvedProjectId && resolvedUserId ? (
          <Terminal projectId={resolvedProjectId} userId={resolvedUserId} />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-zinc-500 font-mono">
            Initializing terminal workspace...
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default BottomPanel;
