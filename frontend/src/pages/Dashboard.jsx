import { signInWithPopup } from 'firebase/auth';
import React, { useEffect, useState, useMemo } from 'react';
import { FcGoogle } from "react-icons/fc";
import {
  FiFolder,
  FiStar,
  FiPlus,
  FiSearch,
  FiX,
  FiMenu,
  FiArrowRight,
  FiCode,
  FiTerminal,
  FiLoader
} from 'react-icons/fi';
import { IoSparkles } from "react-icons/io5";
import { BsCoin } from "react-icons/bs";
import { RiRobot2Line, RiTerminalBoxLine, RiCodeSSlashLine } from 'react-icons/ri';
import { auth, googleProvider } from '../../firebase';
import { login } from '../features/login';
import { useDispatch, useSelector } from 'react-redux';
import { setUserData } from '../redux/userSlice';
import NavBar from '../components/NavBar';
import SideBar from '../components/SideBar';
import { getProjects, getStarredProjects } from '../features/project';
import { setProjects } from '../redux/projectSlice';
import ProjectCard from '../components/ProjectCard';
import CreateProjectModal from '../components/CreateProjectModal';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { NexCodeIcon } from '../components/NexCodeLogo';
import { HiHand } from "react-icons/hi"; // ya FaHandWave / GiWavingHand

// Animation variants for smooth stagger & micro-interactions
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', damping: 24, stiffness: 300 },
  },
};

// Shimmer skeleton card for smooth loading feedback
const ProjectSkeleton = () => (
  <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/70 p-5 shadow-xs backdrop-blur-sm dark:border-white/[0.07] dark:bg-white/[0.02]">
    <div className="flex items-center justify-between mb-4">
      <div className="h-4.5 w-36 rounded-md bg-slate-200/80 animate-pulse dark:bg-white/10" />
      <div className="h-4 w-4 rounded-full bg-slate-200/80 animate-pulse dark:bg-white/10" />
    </div>
    <div className="space-y-2 mb-5">
      <div className="h-3 w-full rounded bg-slate-100 animate-pulse dark:bg-white/[0.05]" />
      <div className="h-3 w-3/4 rounded bg-slate-100 animate-pulse dark:bg-white/[0.05]" />
    </div>
    <div className="border-t border-slate-100 pt-3 flex justify-between items-center dark:border-white/[0.05]">
      <div className="h-3 w-20 rounded bg-slate-100 animate-pulse dark:bg-white/[0.05]" />
      <div className="h-4 w-4 rounded bg-slate-100 animate-pulse dark:bg-white/[0.05]" />
    </div>
  </div>
);

function Dashboard() {
  const [loading, setLoading] = useState(false);
  const [activeSession, setActiveSession] = useState("projects");
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [mobileSideBarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);
  const { projects } = useSelector((state) => state.project);

  const handleLogin = async () => {
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();
      const data = await login(token);
      if (data) {
        dispatch(setUserData(data));
      }
    } catch (error) {
      console.error("Login failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllProjects = async () => {
    setLoadingProjects(true);
    const data = await getProjects();
    dispatch(setProjects(data || []));
    setLoadingProjects(false);
  };

  const fetchStarredProjects = async () => {
    setLoadingProjects(true);
    const data = await getStarredProjects();
    dispatch(setProjects(data || []));
    setLoadingProjects(false);
  };

  useEffect(() => {
    if (activeSession === "projects") {
      fetchAllProjects();
    } else {
      fetchStarredProjects();
    }
  }, [activeSession, userData]);

  // Real-time search filtering on currently loaded projects
  const filteredProjects = useMemo(() => {
    if (!projects || !Array.isArray(projects)) return [];
    if (!searchQuery.trim()) return projects;
    const q = searchQuery.toLowerCase().trim();
    return projects.filter(
      (p) =>
        p?.name?.toLowerCase().includes(q) ||
        p?.description?.toLowerCase().includes(q)
    );
  }, [projects, searchQuery]);

  // Count starred projects for quick metric display
  const starredCount = useMemo(() => {
    if (!projects || !Array.isArray(projects)) return 0;
    return projects.filter((p) => p.starred).length;
  }, [projects]);

  // ===================== LOGIN SCREEN (HIGH-END GLASSMORPHIC HERO GATE) =====================
  if (!userData) {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-slate-50 px-4 transition-colors duration-500 dark:bg-[#07070c]">
        {/* Ambient Gradient Lights */}
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[550px] w-[550px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-indigo-500/25 via-purple-500/20 to-sky-500/20 blur-[130px] dark:from-indigo-600/20 dark:via-purple-600/15 dark:to-transparent" />
        <div className="pointer-events-none absolute -bottom-40 right-1/4 h-[450px] w-[450px] rounded-full bg-blue-500/15 blur-[120px] dark:bg-blue-600/10" />
        <div className="pointer-events-none absolute left-10 top-1/3 h-[300px] w-[300px] rounded-full bg-violet-500/10 blur-[100px] dark:bg-violet-600/10" />

        {/* Subtle grid pattern background */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-50 dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] dark:opacity-30" />

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-md rounded-3xl border border-slate-200/80 bg-white/80 p-7 sm:p-9 text-center shadow-2xl shadow-indigo-500/5 backdrop-blur-2xl transition-all duration-300 dark:border-white/[0.09] dark:bg-[#0d0d15]/80 dark:shadow-black/70"
        >
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-50/80 px-3.5 py-1 text-[11.5px] font-semibold text-indigo-600 backdrop-blur-sm dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-300 mb-6">
            <IoSparkles className="animate-spin text-indigo-500 text-xs" style={{ animationDuration: '4s' }} />
            <span>Next-Gen Autonomous Cloud IDE</span>
          </div>

          {/* Logo badge with ambient pulse */}
          <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center">
            <span className="absolute inset-0 rounded-2xl bg-indigo-500/25 blur-md animate-pulse dark:bg-indigo-400/30" />
            <NexCodeIcon size="2xl" className="shadow-xl ring-2 ring-indigo-500/20" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
          >
            <h2 className="mb-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[26px]">
              Welcome to NexCode
            </h2>
            <p className="mb-7 text-[13.5px] leading-relaxed text-slate-500 dark:text-slate-400">
              Sign in to access your projects, collaborate with autonomous AI agents, and build faster.
            </p>
          </motion.div>

          {/* Sign In Button */}
          <motion.button
            whileHover={{ scale: 1.015, y: -1 }}
            whileTap={{ scale: 0.985 }}
            onClick={handleLogin}
            disabled={loading}
            className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl border border-slate-200/90 bg-white py-3.5 px-4 text-[14px] font-semibold text-slate-800 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md hover:shadow-slate-200/60 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/[0.1] dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 dark:hover:shadow-none cursor-pointer"
          >
            {loading ? (
              <FiLoader className="text-lg animate-spin text-slate-600 dark:text-slate-900" />
            ) : (
              <FcGoogle className="text-xl transition-transform duration-200 group-hover:scale-110" />
            )}
            <span>
              {loading ? "Signing in..." : "Continue with Google"}
            </span>
          </motion.button>

          {/* Feature Highlights Pills */}
          <div className="mt-7 grid grid-cols-3 gap-2 border-t border-slate-200/60 pt-5 text-[11px] text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
            <div className="flex flex-col items-center gap-1.5">
              <RiCodeSSlashLine className="text-[17px] text-indigo-500 dark:text-indigo-400" />
              <span>Monaco Editor</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <RiTerminalBoxLine className="text-[17px] text-purple-500 dark:text-purple-400" />
              <span>Web Terminal</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <RiRobot2Line className="text-[17px] text-pink-500 dark:text-pink-400" />
              <span>AI Agents</span>
            </div>
          </div>

          <p className="mt-6 text-[11px] text-slate-400 dark:text-slate-500">
            By continuing, you agree to our{" "}
            <span className="underline underline-offset-2 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer">Terms</span> &{" "}
            <span className="underline underline-offset-2 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer">Privacy Policy</span>.
          </p>
        </motion.div>
      </div>
    );
  }

  // ===================== MAIN AUTHENTICATED DASHBOARD =====================
  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-[#fafafc] text-slate-900 transition-colors duration-300 dark:bg-[#07070c] dark:text-white">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute -top-40 left-1/3 -z-10 hidden h-[650px] w-[650px] rounded-full bg-indigo-500/[0.04] blur-[150px] dark:block" />
      <div className="pointer-events-none absolute right-0 top-1/3 -z-10 hidden h-[500px] w-[500px] rounded-full bg-violet-500/[0.03] blur-[140px] dark:block" />

      <div className="relative flex min-h-0 flex-1 flex-col z-0">
        {/* Navigation Bar */}
        <NavBar />

        <div className="relative flex min-h-0 flex-1 z-0">
          {/* Desktop SideBar */}
          <aside className="hidden md:block shrink-0">
            <SideBar activeSession={activeSession} setActiveSession={setActiveSession} />
          </aside>

          {/* Animated Mobile Drawer */}
          <AnimatePresence>
            {mobileSideBarOpen && (
              <div className="fixed inset-0 z-50 md:hidden">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setMobileSidebarOpen(false)}
                  className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                />
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "spring", damping: 26, stiffness: 280 }}
                  className="absolute left-0 top-0 h-full w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-2xl dark:border-white/[0.08] dark:bg-[#0d0d14]"
                >
                  <div className="flex items-center justify-between border-b border-slate-200/70 px-4 py-4 dark:border-white/[0.07]">
                    <div className="flex items-center gap-2">
                      <NexCodeIcon size="sm" />
                      <span className="text-[14px] font-semibold text-slate-900 dark:text-white">
                        NexCode Menu
                      </span>
                    </div>
                    <button
                      onClick={() => setMobileSidebarOpen(false)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.08]"
                      aria-label="Close menu"
                    >
                      <FiX className="text-[17px]" />
                    </button>
                  </div>
                  <div className="h-[calc(100%-61px)] overflow-y-auto">
                    <SideBar
                      activeSession={activeSession}
                      setActiveSession={(val) => {
                        setActiveSession(val);
                        setMobileSidebarOpen(false);
                      }}
                    />
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Main Content Area */}
          <main className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-7 lg:px-9 lg:py-8 [scrollbar-width:thin] [scrollbar-color:rgba(100,116,139,0.3)_transparent] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 dark:[&::-webkit-scrollbar-thumb]:bg-white/10 dark:hover:[&::-webkit-scrollbar-thumb]:bg-white/20">

            {/* Mobile Sidebar Toggle Button */}
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => setMobileSidebarOpen(true)}
              className="mb-5 flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-700 shadow-xs transition-all hover:bg-slate-50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.06] md:hidden cursor-pointer"
            >
              <FiMenu className="text-[16px]" />
              <span>Menu</span>
            </motion.button>

            {/* Premium Hero Welcome Banner */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="relative mb-7 overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-white via-slate-50/50 to-indigo-50/30 p-6 sm:p-8 shadow-xs dark:border-white/[0.07] dark:from-white/[0.03] dark:via-white/[0.015] dark:to-indigo-500/[0.03]"
            >
              {/* Subtle decorative glow */}
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/15" />

              <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-50/80 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-400">
                      <IoSparkles className="text-[11px]" />
                      NexCode Cloud Workspace
                    </span>
                  </div>

                  <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                    Welcome back,{" "}
                    <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-purple-300 dark:to-pink-400">
                      {userData?.name?.split(" ")[0] || "User"}
                    </span>
                    <span className="inline-block origin-bottom-right transition-transform hover:rotate-12 cursor-default">
                      <HiHand className="inline-block animate-wave text-yellow-500" />
                    </span>
                  </h1>

                  <p className="mt-1.5 max-w-xl text-[13.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                    Pick up right where you left off, manage cloud containers, or spin up an autonomous AI workflow.
                  </p>

                  {/* Quick Status / Metric Badges */}
                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <div className="flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white/80 px-2.5 py-1 text-[12px] font-medium text-slate-700 shadow-2xs dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300">
                      <FiFolder className="text-indigo-500 text-[13px]" />
                      <span>{projects?.length || 0} Projects</span>
                    </div>

                    <div className="flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white/80 px-2.5 py-1 text-[12px] font-medium text-slate-700 shadow-2xs dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300">
                      <FiStar className="text-amber-500 text-[13px]" />
                      <span>{starredCount} Starred</span>
                    </div>

                    <div
                      onClick={() => navigate("/plan")}
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-indigo-200/60 bg-indigo-50/70 px-2.5 py-1 text-[12px] font-medium text-indigo-700 transition-colors hover:bg-indigo-100/70 dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
                      title="Click to view upgrade plans"
                    >
                      <BsCoin className="text-indigo-600 dark:text-indigo-400 text-[13px]" />
                      <span>{userData?.credits ?? 0} Credits</span>
                      <FiArrowRight className="text-[11px] opacity-70" />
                    </div>
                  </div>
                </div>

                {/* Primary CTA Button: Create Project */}
                <div className="shrink-0">
                  <motion.button
                    whileHover={{ scale: 1.025, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setOpenModal(true)}
                    className="group relative flex w-full sm:w-auto items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-slate-900 to-indigo-950 px-5 py-3 text-[13.5px] font-semibold text-white shadow-lg shadow-slate-900/15 transition-all hover:shadow-xl hover:shadow-indigo-900/20 dark:from-white dark:to-slate-100 dark:text-slate-900 dark:shadow-white/5 cursor-pointer"
                  >
                    <FiPlus className="text-[16px] transition-transform duration-200 group-hover:rotate-90" />
                    <span>New Project</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>

            {/* Filter & Search Toolbar */}
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/70 pb-4 dark:border-white/[0.06]">
              {/* Session Switcher Tabs (All vs Starred) */}
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/70 p-1 backdrop-blur-sm dark:border-white/[0.08] dark:bg-white/[0.03]">
                <button
                  onClick={() => setActiveSession("projects")}
                  className={`relative flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${activeSession === "projects"
                      ? "text-slate-900 dark:text-white"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    }`}
                >
                  {activeSession === "projects" && (
                    <motion.div
                      layoutId="activeTabPill"
                      className="absolute inset-0 rounded-lg bg-slate-100 dark:bg-white/10"
                      transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                    />
                  )}
                  <FiFolder className="relative z-10 text-[14px]" />
                  <span className="relative z-10">All Projects</span>
                  <span className="relative z-10 rounded-full bg-slate-200/70 px-1.5 py-0.2 text-[10.5px] font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-300">
                    {activeSession === "projects" ? projects?.length || 0 : ""}
                  </span>
                </button>

                <button
                  onClick={() => setActiveSession("starred")}
                  className={`relative flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${activeSession === "starred"
                      ? "text-slate-900 dark:text-white"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    }`}
                >
                  {activeSession === "starred" && (
                    <motion.div
                      layoutId="activeTabPill"
                      className="absolute inset-0 rounded-lg bg-slate-100 dark:bg-white/10"
                      transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                    />
                  )}
                  <FiStar className="relative z-10 text-[14px] text-amber-500" />
                  <span className="relative z-10">Starred</span>
                  <span className="relative z-10 rounded-full bg-slate-200/70 px-1.5 py-0.2 text-[10.5px] font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-300">
                    {starredCount}
                  </span>
                </button>
              </div>

              {/* Real-time Project Search */}
              <div className="relative w-full sm:w-64">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[15px] text-slate-400 dark:text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter projects..."
                  className="w-full rounded-xl border border-slate-200/80 bg-white/80 py-1.5 pl-9 pr-8 text-[13px] text-slate-800 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-white dark:placeholder-slate-500 dark:focus:border-indigo-400"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer"
                  >
                    <FiX className="text-[13px]" />
                  </button>
                )}
              </div>
            </div>

            {/* Content Display Switcher */}
            {loadingProjects ? (
              <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <ProjectSkeleton key={n} />
                ))}
              </div>
            ) : projects?.length === 0 ? (
              /* Completely Empty State */
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="group relative mb-8 flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-dashed border-slate-300/80 bg-white/40 px-6 py-14 text-center backdrop-blur-sm transition-colors hover:border-slate-400/80 dark:border-white/[0.1] dark:bg-white/[0.015] dark:hover:border-white/20 sm:py-20"
              >
                <div className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-white/[0.05]">
                  <FiFolder className="text-[28px] text-indigo-600 transition-transform duration-200 group-hover:scale-110 dark:text-indigo-400" />
                </div>

                <h3 className="mb-2 text-[17px] font-semibold tracking-tight text-slate-900 dark:text-white">
                  {activeSession === "starred" ? "No starred projects yet" : "No projects created yet"}
                </h3>

                <p className="mb-6 max-w-sm text-[13.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {activeSession === "starred"
                    ? "Star key projects to bookmark them here for fast access anytime."
                    : "Create your first project to start coding with Monaco, live preview and our AI assistant."}
                </p>

                {activeSession !== "starred" && (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setOpenModal(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-[13px] font-semibold text-white shadow-md transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 cursor-pointer"
                  >
                    <FiPlus className="text-[15px]" />
                    <span>Create Your First Project</span>
                  </motion.button>
                )}
              </motion.div>
            ) : filteredProjects.length === 0 ? (
              /* No Search Match State */
              <div className="mb-8 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white/50 px-6 py-12 text-center dark:border-white/[0.06] dark:bg-white/[0.02]">
                <FiSearch className="mb-2 text-[24px] text-slate-400 dark:text-slate-500" />
                <h4 className="text-[15px] font-semibold text-slate-800 dark:text-slate-200">
                  No projects match "{searchQuery}"
                </h4>
                <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
                  Try searching with different keywords or clear your search query.
                </p>
                <button
                  onClick={() => setSearchQuery("")}
                  className="mt-4 rounded-lg bg-slate-100 px-3 py-1.5 text-[12px] font-medium text-slate-700 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15 cursor-pointer"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              /* Project Grid */
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4"
              >
                {filteredProjects.map((p, i) => (
                  <motion.div
                    key={p._id || p.id || i}
                    variants={itemVariants}
                    className="h-full"
                  >
                    <ProjectCard project={p} />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </main>
        </div>
      </div>

      {/* Project Creation Modal */}
      {openModal && (
        <CreateProjectModal
          openModal={openModal}
          open={openModal}
          onClose={() => setOpenModal(false)}
        />
      )}
    </div>
  );
}

export default Dashboard;