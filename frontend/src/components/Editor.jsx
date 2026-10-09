import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FiSave, FiCheck, FiX, FiCode, FiLoader } from 'react-icons/fi';
import { RiCodeSSlashLine } from 'react-icons/ri';
import { getFileIcon } from '../utils/customizeIcon';
import { updateFile } from '../features/file';
import MonacoEditor from '@monaco-editor/react';

function Editor({ activeTab, openTabs, setOpenTabs, setActiveTab }) {
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [code, setCode] = useState("");

  useEffect(() => {
    setCode(activeTab?.content || "");
  }, [activeTab]);

  const handleCloseTab = (e, id) => {
    e.stopPropagation();
    const result = openTabs.filter((tab) => tab._id !== id);
    setOpenTabs(result);
    if (activeTab?._id === id) {
      setActiveTab(result.length ? result[result.length - 1] : null);
    }
  };

  const save = async () => {
    if (!activeTab || saving) return;
    try {
      setSaving(true);
      await updateFile({ name: activeTab?.name, content: code, id: activeTab?._id });
      setActiveTab({ ...activeTab, content: code });
      setOpenTabs((tabs) =>
        tabs.map((tab) => (tab._id === activeTab._id ? { ...tab, content: code } : tab))
      );
      setSaving(false);
      setJustSaved(true);
      setTimeout(() => {
        setJustSaved(false);
      }, 1500);
    } catch (error) {
      setSaving(false);
      console.error("Save file error:", error);
    }
  };

  // Keyboard shortcut: Ctrl+S / Cmd+S to save file
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeTab, code, saving]);

  if (!activeTab) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[#0a0a0e] text-zinc-600 px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.02]">
          <RiCodeSSlashLine className="text-3xl text-zinc-600" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="text-[14px] font-semibold text-zinc-300">
            No File Selected
          </span>
          <span className="text-xs text-zinc-500 max-w-xs">
            Open a file from the explorer on the left or prompt the AI Agent to scaffold your project.
          </span>
        </div>
      </div>
    );
  }

  const ActiveIcon = getFileIcon(activeTab?.name).icon;
  const activeColor = getFileIcon(activeTab?.name).color;

  return (
    <div className="flex flex-1 flex-col bg-[#0a0a0e] overflow-hidden">
      {/* File Tabs Strip */}
      <div className="flex h-10 shrink-0 items-center overflow-x-auto border-b border-white/[0.08] bg-[#0c0c10]/95 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <AnimatePresence initial={false}>
          {openTabs.map((tab) => {
            const active = activeTab?._id === tab?._id;
            const { icon: TabIcon, color: tabColor } = getFileIcon(tab?.name);

            return (
              <motion.div
                key={tab._id}
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.15 }}
                onClick={() => setActiveTab(tab)}
                className={`group relative flex h-full cursor-pointer items-center gap-2 whitespace-nowrap border-r border-white/[0.06] px-3.5 transition-colors ${
                  active
                    ? "bg-[#0a0a0e] text-white"
                    : "text-zinc-400 hover:bg-white/[0.03] hover:text-zinc-200"
                }`}
              >
                <TabIcon className={`text-[14px] shrink-0 ${tabColor}`} />
                <span className="text-[12.5px] font-medium">{tab?.name}</span>

                <button
                  onClick={(e) => handleCloseTab(e, tab?._id)}
                  className="rounded-md p-1 text-zinc-500 opacity-80 sm:opacity-0 transition-opacity hover:bg-white/10 hover:text-white sm:group-hover:opacity-100 cursor-pointer"
                  title="Close tab"
                >
                  <FiX className="text-xs" />
                </button>

                {active && (
                  <motion.div
                    layoutId="activeTabUnderline"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-indigo-500 to-purple-500"
                    transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Action / Information Subbar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/[0.08] px-4 bg-[#0a0a0e]">
        <div className="flex items-center gap-2 min-w-0">
          <ActiveIcon className={`text-[15px] shrink-0 ${activeColor}`} />
          <span className="text-[12.5px] font-semibold text-zinc-200 truncate">
            {activeTab?.name}
          </span>
          <span className="ml-2 rounded-md bg-white/[0.04] px-2 py-0.5 text-[10px] font-mono uppercase text-zinc-400 border border-white/5">
            {activeTab?.language || "plaintext"}
          </span>
        </div>

        {/* Save File Button */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={save}
          disabled={saving}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer ${
            justSaved
              ? "bg-emerald-600 hover:bg-emerald-500"
              : "bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600"
          } disabled:cursor-not-allowed disabled:opacity-50`}
        >
          <AnimatePresence initial={false} mode="wait">
            {saving ? (
              <motion.span
                key="saving"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5"
              >
                <FiLoader className="text-xs animate-spin" />
                <span>Saving...</span>
              </motion.span>
            ) : justSaved ? (
              <motion.span
                key="saved"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5"
              >
                <FiCheck className="text-xs" />
                <span>Saved</span>
              </motion.span>
            ) : (
              <motion.span
                key="save"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5"
              >
                <FiSave className="text-xs" />
                <span>Save</span>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Monaco Editor Container */}
      <div className="min-h-0 flex-1">
        <MonacoEditor
          height="100%"
          theme="vs-dark"
          language={activeTab?.language || "plaintext"}
          value={code}
          onChange={(value) => setCode(value || "")}
          options={{
            fontSize: 13.5,
            fontFamily: "JetBrains Mono, Menlo, Monaco, Consolas, monospace",
            lineHeight: 22,
            automaticLayout: true,
            minimap: { enabled: false },
            wordWrap: "on",
            scrollBeyondLastLine: false,
            padding: { top: 12 },
            renderLineHighlight: "all",
            smoothScrolling: true,
          }}
        />
      </div>
    </div>
  );
}

export default Editor;
