import React, { useState } from 'react';
import { motion, AnimatePresence } from "motion/react";
import { FiStar, FiTrash2, FiArrowUpRight, FiFolder, FiCheck, FiX } from "react-icons/fi";
import { AiFillStar } from "react-icons/ai";
import { deleteProject, toggleStar } from '../features/project';
import { useDispatch } from 'react-redux';
import { setDeleteProject, starProject } from '../redux/projectSlice';
import { useNavigate } from 'react-router-dom';

function ProjectCard({ project }) {
  const [loadingStar, setLoadingStar] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleToggleStar = async (e) => {
    e.stopPropagation();
    if (loadingStar) return;
    setLoadingStar(true);
    try {
      await toggleStar(project?._id);
      dispatch(starProject(project?._id));
    } catch (err) {
      console.error("Star toggle error:", err);
    } finally {
      setLoadingStar(false);
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    setLoadingDelete(true);
    try {
      await deleteProject(project?._id);
      dispatch(setDeleteProject(project?._id));
    } catch (err) {
      console.error("Delete error:", err);
    } finally {
      setLoadingDelete(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      onClick={() => {
        navigate(`/project/${project?._id}`);
      }}
      className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-xs backdrop-blur-sm transition-all duration-200 hover:border-indigo-500/30 hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5 cursor-pointer dark:border-white/[0.07] dark:bg-[#0c0c14]/70 dark:hover:border-indigo-400/30 dark:hover:bg-[#10101a]"
    >
      {/* Top Header: Folder Icon + Star Toggle */}
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-500/10 dark:text-indigo-400 dark:group-hover:bg-indigo-600 dark:group-hover:text-white">
            <FiFolder className="text-[18px]" />
          </div>

          <div className="flex items-center gap-1">
            <motion.button
              whileTap={{ scale: 0.85 }}
              disabled={loadingStar}
              onClick={handleToggleStar}
              title={project?.starred ? "Unstar project" : "Star project"}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all ${
                project?.starred
                  ? "text-amber-500 bg-amber-50 dark:bg-amber-500/10"
                  : "text-slate-300 hover:bg-slate-100 hover:text-slate-600 dark:text-zinc-600 dark:hover:bg-white/[0.06] dark:hover:text-zinc-300"
              }`}
            >
              {project?.starred ? (
                <AiFillStar className="text-[17px] text-amber-500 animate-[pulse_1.5s_infinite]" />
              ) : (
                <FiStar className="text-[15px]" />
              )}
            </motion.button>
          </div>
        </div>

        {/* Project Title with External Arrow indicator */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[15px] font-bold tracking-tight text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400 truncate">
            {project?.name || "Untitled Project"}
          </h3>
          <FiArrowUpRight className="text-[14px] text-slate-400 opacity-60 sm:opacity-0 transition-all duration-200 sm:group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0 dark:text-slate-500" />
        </div>

        {/* Project Description */}
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-500 line-clamp-2 min-h-[2.4rem] dark:text-slate-400">
          {project?.description || "No project description provided."}
        </p>
      </div>

      {/* Footer: Date / Badge & Delete controls */}
      <div
        className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-white/[0.05]"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-white/[0.05] dark:text-slate-400">
          Workspace
        </span>

        {/* Delete Confirmation or Trash Trigger */}
        <div className="relative">
          <AnimatePresence mode="wait">
            {confirmDelete ? (
              <motion.div
                key="confirm"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex items-center gap-1.5"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmDelete(false);
                  }}
                  className="flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10 cursor-pointer"
                >
                  <FiX className="text-xs" />
                  <span>Cancel</span>
                </button>

                <button
                  type="button"
                  disabled={loadingDelete}
                  onClick={handleDelete}
                  className="flex h-7 items-center gap-1 rounded-md bg-red-500 px-2 text-[11px] font-medium text-white shadow-xs hover:bg-red-600 disabled:opacity-50 cursor-pointer"
                >
                  <FiCheck className="text-xs" />
                  <span>{loadingDelete ? "..." : "Delete"}</span>
                </button>
              </motion.div>
            ) : (
              <motion.button
                key="trash"
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmDelete(true);
                }}
                title="Delete project"
                className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 sm:text-slate-300 opacity-80 sm:opacity-0 transition-all hover:bg-red-50 hover:text-red-500 sm:group-hover:opacity-100 dark:text-zinc-500 dark:hover:bg-red-500/10 dark:hover:text-red-400 cursor-pointer"
              >
                <FiTrash2 className="text-[13px]" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

export default ProjectCard;
