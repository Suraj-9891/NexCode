import React, { useState, useEffect } from 'react';
import { motion } from "motion/react";
import { FiX, FiFolderPlus, FiPlus, FiLoader } from 'react-icons/fi';
import { createProject } from '../features/project';
import { useDispatch } from 'react-redux';
import { addNewProject } from '../redux/projectSlice';
import { createRootFolder } from '../features/file';

function CreateProjectModal({ openModal, onClose }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const handleCreateProject = async (e) => {
    if (e) e.preventDefault();
    if (!name.trim() || loading) return;

    setLoading(true);
    try {
      const data = await createProject({ name: name.trim(), description: description.trim() });
      if (data?._id) {
        await createRootFolder({ projectId: data._id, projectName: data.name });
        dispatch(addNewProject(data));
        onClose();
      }
    } catch (err) {
      console.error("Failed to create project:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Blurred Backdrop */}
      <motion.div
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-md dark:bg-black/70"
      />

      {/* Decorative ambient glowing ring */}
      <div className="pointer-events-none absolute -z-10 h-[500px] w-[500px] rounded-full bg-indigo-500/15 blur-[140px] dark:bg-indigo-500/20" />

      {/* Modal Dialog Box */}
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.96 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-2xl shadow-indigo-950/15 backdrop-blur-2xl dark:border-white/[0.1] dark:bg-[#0e0e17]/95 dark:shadow-black/80 sm:p-7"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-5 dark:border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
              <FiFolderPlus className="text-[19px]" />
            </div>
            <div>
              <h2 className="text-[17px] font-bold tracking-tight text-slate-900 dark:text-white">
                Create New Project
              </h2>
              <p className="text-[12px] text-slate-500 dark:text-slate-400">
                Launch a cloud workspace with AI workflows
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-white/[0.08] dark:hover:text-white cursor-pointer"
          >
            <FiX className="text-[17px]" />
          </button>
        </div>

        {/* Input Form */}
        <form onSubmit={handleCreateProject} className="space-y-4.5 py-5">
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-slate-700 dark:text-slate-300">
              Project Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. portfolio-app, ai-saas-dashboard"
              autoFocus
              required
              className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-4 py-2.5 text-[13.5px] text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15 dark:border-white/[0.09] dark:bg-white/[0.03] dark:text-white dark:placeholder-slate-500 dark:focus:bg-white/[0.06] dark:focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-slate-700 dark:text-slate-300">
              Description <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Brief summary of this workspace and tech stack..."
              className="w-full resize-none rounded-xl border border-slate-200/90 bg-slate-50/70 px-4 py-2.5 text-[13.5px] text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15 dark:border-white/[0.09] dark:bg-white/[0.03] dark:text-white dark:placeholder-slate-500 dark:focus:bg-white/[0.06] dark:focus:border-indigo-400"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] cursor-pointer"
            >
              Cancel
            </button>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading || !name.trim()}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 px-5 py-2 text-[13px] font-semibold text-white shadow-md shadow-indigo-600/25 transition-all hover:from-indigo-500 hover:to-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <FiLoader className="text-[14px] animate-spin" />
                  <span>Creating Workspace...</span>
                </>
              ) : (
                <>
                  <FiPlus className="text-[15px]" />
                  <span>Create Workspace</span>
                </>
              )}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default CreateProjectModal;
