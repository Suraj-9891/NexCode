import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMoon, FiLogOut, FiChevronDown, FiHome } from "react-icons/fi";
import { IoSunnyOutline, IoSparkles } from "react-icons/io5";
import { RiShieldUserLine } from "react-icons/ri";
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/logout';
import { setUserData } from '../redux/userSlice';
import { motion, AnimatePresence } from 'motion/react';
import NexCodeLogo from './NexCodeLogo';

function NavBar() {
  const [isDark, setIsDark] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);

  const name = userData?.name || "Guest";
  const email = userData?.email || "";
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";

  const handleLogout = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      dispatch(setUserData(null));
      setMenuOpen(false);
      navigate('/');
    }
  };

  // Close profile menu on outside click or Escape key press
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const theme = window.localStorage.getItem("theme");
    const dark = theme ? theme === "dark" : true;
    document.documentElement.classList.toggle("dark", dark);
    setIsDark(dark);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("theme", next ? "dark" : "light");
  };

  return (
    <header className="relative z-40 w-full h-16 shrink-0 bg-white/80 dark:bg-[#07070c]/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/[0.07] flex items-center justify-between px-4 sm:px-6 font-sans transition-colors duration-300">
      {/* Brand Identity */}
      <Link to="/" title="NexCode Home" className="cursor-pointer">
        <NexCodeLogo size="lg" showSubtitle={true} subtitle="Cloud Workspace" />
      </Link>

      {/* Right Navigation Controls */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Theme Toggle Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200/70 bg-white/60 text-slate-600 shadow-2xs hover:bg-slate-100 hover:text-slate-900 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white transition-colors cursor-pointer"
        >
          {isDark ? (
            <FiMoon className="text-[17px] text-indigo-400 transition-transform hover:-rotate-12" />
          ) : (
            <IoSunnyOutline className="text-[18px] text-amber-500 transition-transform hover:rotate-45" />
          )}
        </motion.button>

        {/* User Account Menu Container */}
        <div className="relative" ref={menuRef}>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setMenuOpen((p) => !p)}
            aria-expanded={menuOpen}
            aria-haspopup="true"
            aria-label="User profile options"
            className="flex items-center gap-2.5 pl-1.5 pr-3 h-10 rounded-xl border border-slate-200/70 bg-white/60 shadow-2xs hover:bg-slate-100 hover:border-slate-300 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:bg-white/[0.07] dark:hover:border-white/[0.12] transition-all cursor-pointer"
          >
            <div className="relative flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-bold text-[12px] shadow-xs">
              {initials}
            </div>

            <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-200 hidden sm:inline max-w-[120px] truncate">
              {name}
            </span>

            <FiChevronDown
              className={`text-slate-400 dark:text-slate-500 text-[13px] transition-transform duration-200 ${
                menuOpen ? "rotate-180" : ""
              }`}
            />
          </motion.button>

          {/* User Account Dropdown */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 top-full mt-2 w-60 rounded-2xl bg-white/95 dark:bg-[#11111a]/95 backdrop-blur-2xl border border-slate-200/90 dark:border-white/[0.09] shadow-2xl shadow-indigo-950/10 dark:shadow-black/70 py-1.5 z-50 pointer-events-auto"
                style={{ pointerEvents: 'auto' }}
              >
                {/* User Header Details */}
                <div className="px-3.5 py-3 border-b border-slate-100 dark:border-white/[0.06] flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white font-bold text-xs shrink-0 shadow-sm">
                    {initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                      {name}
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-400 truncate" title={email}>
                      {email || "Signed in"}
                    </p>
                  </div>
                </div>

                {/* Status Indicator */}
                <div className="px-3.5 py-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-white/[0.04]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    Active Session
                  </span>
                  <RiShieldUserLine className="text-[13px] text-slate-400" />
                </div>

                {/* Visit Home Page link */}
                <div className="p-1.5 border-b border-slate-100 dark:border-white/[0.04]">
                  <Link
                    to="/"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] rounded-xl transition-colors"
                  >
                    <FiHome className="text-[15px] text-indigo-500" />
                    <span>Visit Home Page</span>
                  </Link>
                </div>

                {/* Logout Action Button */}
                <div className="p-1.5">
                  <motion.button
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={handleLogout}
                    className="relative z-10 w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 active:bg-red-100 dark:active:bg-red-500/20 rounded-xl transition-colors cursor-pointer pointer-events-auto text-left"
                  >
                    <FiLogOut className="text-[15px] shrink-0" />
                    <span>Sign Out</span>
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

export default NavBar;
