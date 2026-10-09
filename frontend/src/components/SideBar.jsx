import React from 'react';
import { motion } from "motion/react";
import { FiFolder, FiStar, FiZap, FiChevronRight, FiHome } from "react-icons/fi";
import { BsCoin } from "react-icons/bs";
import { RiSparklingFill } from "react-icons/ri";
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

function SideBar({ activeSession, setActiveSession }) {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  const credits = userData?.credits ?? 0;

  return (
    <div className="flex h-full w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white/70 px-3.5 py-5 font-sans backdrop-blur-xl transition-colors duration-300 dark:border-white/[0.07] dark:bg-[#09090f]/80">
      {/* Navigation Sections */}
      <div className="flex flex-col gap-1.5">
        <span className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Navigation
        </span>

        {/* Home Link */}
        <motion.div
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate("/")}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-slate-200 cursor-pointer transition-all"
        >
          <FiHome className="text-[16px] text-slate-400 dark:text-slate-500" />
          <span>Home Page</span>
        </motion.div>

        <span className="px-2 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Workspaces
        </span>

        {/* Projects Tab */}
        <motion.div
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveSession("projects")}
          className={`relative flex items-center justify-between rounded-xl px-3 py-2.5 text-[13.5px] font-medium cursor-pointer transition-all duration-150 ${
            activeSession === "projects"
              ? "text-slate-900 dark:text-white"
              : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-slate-200"
          }`}
        >
          {activeSession === "projects" && (
            <motion.div
              layoutId="sidebarActivePill"
              className="absolute inset-0 rounded-xl border border-indigo-500/20 bg-indigo-50/80 dark:border-indigo-400/20 dark:bg-indigo-500/10"
              transition={{ type: "spring", stiffness: 350, damping: 30 }}
            />
          )}
          <div className="relative z-10 flex items-center gap-2.5">
            <FiFolder
              className={`text-[16px] transition-colors ${
                activeSession === "projects" ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-slate-500"
              }`}
            />
            <span className="font-semibold">All Projects</span>
          </div>
          <FiChevronRight
            className={`relative z-10 text-[13px] transition-transform ${
              activeSession === "projects" ? "text-indigo-600 dark:text-indigo-400 translate-x-0.5" : "text-slate-300 dark:text-slate-600"
            }`}
          />
        </motion.div>

        {/* Starred Tab */}
        <motion.div
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveSession("starred")}
          className={`relative flex items-center justify-between rounded-xl px-3 py-2.5 text-[13.5px] font-medium cursor-pointer transition-all duration-150 ${
            activeSession === "starred"
              ? "text-slate-900 dark:text-white"
              : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-slate-200"
          }`}
        >
          {activeSession === "starred" && (
            <motion.div
              layoutId="sidebarActivePill"
              className="absolute inset-0 rounded-xl border border-amber-500/20 bg-amber-50/80 dark:border-amber-400/20 dark:bg-amber-500/10"
              transition={{ type: "spring", stiffness: 350, damping: 30 }}
            />
          )}
          <div className="relative z-10 flex items-center gap-2.5">
            <FiStar
              className={`text-[16px] transition-colors ${
                activeSession === "starred" ? "text-amber-500 fill-amber-500/30" : "text-slate-400 dark:text-slate-500"
              }`}
            />
            <span className="font-semibold">Starred</span>
          </div>
          <FiChevronRight
            className={`relative z-10 text-[13px] transition-transform ${
              activeSession === "starred" ? "text-amber-500 translate-x-0.5" : "text-slate-300 dark:text-slate-600"
            }`}
          />
        </motion.div>
      </div>

      <div className="my-5 h-px bg-slate-200/80 dark:bg-white/[0.06]" />

      {/* AI Credits Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 shadow-xs backdrop-blur-xl transition-all dark:border-white/[0.08] dark:bg-white/[0.03]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
              <BsCoin className="text-[14px]" />
            </div>
            <span className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">
              AI Credits
            </span>
          </div>
          <span className="text-[14px] font-bold text-slate-900 dark:text-white">
            {credits}
          </span>
        </div>

        {/* Credit Gauge Line */}
        <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden dark:bg-white/10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, Math.max(10, (credits / 500) * 100))}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
          />
        </div>
        <p className="mt-2 text-[10.5px] text-slate-400 dark:text-slate-500">
          Reset scheduled each billing cycle
        </p>
      </div>

      {/* Spacer to push Upgrade card to bottom */}
      <div className="flex-1" />

      {/* Upgrade Plan Card */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-50/60 via-white to-purple-50/40 p-4 shadow-sm dark:border-indigo-400/20 dark:from-indigo-500/10 dark:via-white/[0.02] dark:to-purple-500/5">
        <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-indigo-500/10 blur-xl" />

        <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 mb-1">
          <RiSparklingFill className="text-xs" />
          <span className="text-[11px] font-bold uppercase tracking-wider">
            Pro Upgrade
          </span>
        </div>

        <p className="text-[13px] font-bold text-slate-900 dark:text-white">
          Need More Speed?
        </p>
        <p className="mt-0.5 mb-3 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
          Get 500+ AI credits, faster agents, and high-priority builds.
        </p>

        <motion.button
          onClick={() => navigate("/plan")}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 py-2.5 text-[12px] font-semibold text-white shadow-md shadow-indigo-600/20 transition-all hover:from-indigo-500 hover:to-indigo-600 cursor-pointer"
        >
          <FiZap className="text-[13px] transition-transform group-hover:scale-110" />
          <span>View Plans</span>
        </motion.button>
      </div>
    </div>
  );
}

export default SideBar;
