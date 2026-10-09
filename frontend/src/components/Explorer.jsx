import React, { useState } from "react";
import { motion } from "motion/react";
import { FiRefreshCw, FiPlus, FiFolder } from "react-icons/fi";
import { BsFolder2Open } from "react-icons/bs";
import Folder from "./Folder";
import { createRootFolder } from "../features/file";

function Explorer({ projectId, tree, reloadTree, openFile }) {
  const safeTree = Array.isArray(tree) ? tree : [];
  const [initializing, setInitializing] = useState(false);

  const handleInitRoot = async () => {
    setInitializing(true);
    try {
      await createRootFolder({ projectId, projectName: "root" });
      await reloadTree();
    } catch (err) {
      console.error("Init root error:", err);
    } finally {
      setInitializing(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -16, width: 0 }}
      animate={{ opacity: 1, x: 0, width: 280 }}
      exit={{ opacity: 0, x: -16, width: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="flex flex-col overflow-hidden border-r border-white/[0.08] bg-[#0c0c10]/95 backdrop-blur-xl"
    >
      {/* Header */}
      <div className="flex h-11 w-70 shrink-0 items-center justify-between border-b border-white/[0.08] px-3.5">
        <div className="flex items-center gap-2">
          <FiFolder className="text-xs text-indigo-400" />
          <span className="text-[11px] font-bold tracking-wider uppercase text-zinc-400">
            Explorer
          </span>
        </div>

        <motion.button
          whileHover={{ rotate: 180 }}
          whileTap={{ scale: 0.9 }}
          transition={{ duration: 0.3 }}
          onClick={reloadTree}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
          title="Refresh Explorer"
        >
          <FiRefreshCw className="text-xs" />
        </motion.button>
      </div>

      {/* File Tree List */}
      <div className="w-70 flex-1 overflow-y-auto px-1.5 py-2.5 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.08)_transparent]">
        {safeTree.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] text-zinc-500">
              <BsFolder2Open className="text-2xl" />
            </div>

            <div>
              <span className="text-[13px] font-semibold text-zinc-300">
                Empty Workspace
              </span>
              <p className="mt-1 text-[11.5px] leading-relaxed text-zinc-500">
                Initialize the root folder to start adding files and folders.
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleInitRoot}
              disabled={initializing}
              className="mt-1 inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2 text-[11.5px] font-semibold text-indigo-300 transition-colors hover:bg-indigo-500/20 disabled:opacity-50 cursor-pointer"
            >
              <FiPlus className="text-xs" />
              <span>{initializing ? "Setting up..." : "Create Root Folder"}</span>
            </motion.button>
          </div>
        ) : (
          safeTree.map((node, index) => (
            <Folder
              key={node._id || node.id || node.path || node.name || index}
              projectId={projectId}
              node={node}
              tree={safeTree}
              reloadTree={reloadTree}
              openFile={openFile}
            />
          ))
        )}
      </div>
    </motion.div>
  );
}

export default Explorer;