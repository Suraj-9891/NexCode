import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiMoon, FiMenu, FiX, FiArrowRight, FiUser, FiLogIn } from 'react-icons/fi';
import { IoSunnyOutline, IoSparkles } from 'react-icons/io5';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'motion/react';
import NexCodeLogo from './NexCodeLogo';
import AuthModal from './AuthModal';

function LandingNav({ onOpenAuth }) {
  const [isDark, setIsDark] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('login');

  const navigate = useNavigate();
  const location = useLocation();
  const { userData } = useSelector((state) => state.user);

  // Initialize and synchronize theme with existing NavBar logic
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const theme = window.localStorage.getItem('theme');
    const dark = theme ? theme === 'dark' : true;
    document.documentElement.classList.toggle('dark', dark);
    setIsDark(dark);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    window.localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  const handleOpenAuth = (mode = 'login') => {
    if (onOpenAuth) {
      onOpenAuth(mode);
    } else {
      setModalMode(mode);
      setModalOpen(true);
    }
    setMobileMenuOpen(false);
  };

  // Smooth scroll handler for anchor links
  const handleAnchorClick = (e, targetId) => {
    if (location.pathname === '/') {
      e.preventDefault();
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(`/#${targetId}`);
    }
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { name: 'Features', id: 'features', isAnchor: true },
    { name: 'How It Works', id: 'how-it-works', isAnchor: true },
    { name: 'Benefits', id: 'benefits', isAnchor: true },
    { name: 'Pricing', path: '/plan', isAnchor: false },
    { name: 'About', path: '/about', isAnchor: false },
    { name: 'Contact', path: '/contact', isAnchor: false },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full backdrop-blur-2xl bg-white/80 dark:bg-[#07070c]/85 border-b border-slate-200/80 dark:border-white/[0.07] transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="cursor-pointer" aria-label="NexCode Home">
            <NexCodeLogo size="lg" showSubtitle={true} subtitle="Cloud Workspace" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((item) =>
              item.isAnchor ? (
                <a
                  key={item.name}
                  href={`#${item.id}`}
                  onClick={(e) => handleAnchorClick(e, item.id)}
                  className="px-3 py-1.5 text-[13.5px] font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-white rounded-lg hover:bg-slate-100/70 dark:hover:bg-white/[0.05] transition-colors"
                >
                  {item.name}
                </a>
              ) : (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`px-3 py-1.5 text-[13.5px] font-medium rounded-lg transition-colors ${
                    location.pathname === item.path
                      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/80 dark:bg-indigo-500/10'
                      : 'text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  {item.name}
                </Link>
              )
            )}
          </nav>

          {/* Right CTA & Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-600 shadow-2xs hover:bg-slate-100 hover:text-slate-900 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white transition-colors cursor-pointer"
            >
              {isDark ? (
                <FiMoon className="text-[17px] text-indigo-400 transition-transform hover:-rotate-12" />
              ) : (
                <IoSunnyOutline className="text-[18px] text-amber-500 transition-transform hover:rotate-45" />
              )}
            </motion.button>

            {/* User Auth Buttons */}
            {userData ? (
              <Link
                to="/dashboard"
                className="group flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-[13.5px] font-semibold shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all cursor-pointer"
              >
                <div className="h-5 w-5 rounded-md bg-white/20 flex items-center justify-center text-[10.5px] font-bold">
                  {userData?.name ? userData.name[0].toUpperCase() : <FiUser />}
                </div>
                <span>Open Dashboard</span>
                <FiArrowRight className="text-xs transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                {/* Explicit Login Button */}
                <button
                  onClick={() => handleOpenAuth('login')}
                  className="flex items-center gap-1.5 px-3 sm:px-3.5 py-2 text-[13px] sm:text-[13.5px] font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.05] rounded-xl transition-colors cursor-pointer"
                >
                  <FiLogIn className="text-sm" />
                  <span>Login</span>
                </button>

                {/* Explicit Sign Up Button */}
                <button
                  onClick={() => handleOpenAuth('signup')}
                  className="flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-[13px] sm:text-[13.5px] font-semibold shadow-md shadow-indigo-600/25 hover:shadow-indigo-600/40 transition-all cursor-pointer"
                >
                  <IoSparkles className="text-xs text-cyan-300" />
                  <span>Sign Up</span>
                </button>
              </div>
            )}

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle mobile menu"
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <FiX className="text-lg" /> : <FiMenu className="text-lg" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: 'easeInOut' }}
              className="md:hidden overflow-hidden border-b border-slate-200/80 dark:border-white/[0.08] bg-white/95 dark:bg-[#090910]/95 backdrop-blur-2xl px-4 pt-3 pb-6 space-y-3"
            >
              <div className="flex flex-col space-y-1">
                {navLinks.map((item) =>
                  item.isAnchor ? (
                    <a
                      key={item.name}
                      href={`#${item.id}`}
                      onClick={(e) => handleAnchorClick(e, item.id)}
                      className="px-3.5 py-2.5 text-[14px] font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-white/[0.05] rounded-xl transition-colors"
                    >
                      {item.name}
                    </a>
                  ) : (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`px-3.5 py-2.5 text-[14px] font-medium rounded-xl transition-colors ${
                        location.pathname === item.path
                          ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      {item.name}
                    </Link>
                  )
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] space-y-2">
                {userData ? (
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-[14px] shadow-md shadow-indigo-600/25"
                  >
                    <span>Go to Workspace Dashboard</span>
                    <FiArrowRight />
                  </Link>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleOpenAuth('login')}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] text-slate-800 dark:text-white font-semibold text-[13.5px] cursor-pointer"
                    >
                      <FiLogIn />
                      <span>Login</span>
                    </button>
                    <button
                      onClick={() => handleOpenAuth('signup')}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-[13.5px] shadow-md shadow-indigo-600/25 cursor-pointer"
                    >
                      <IoSparkles className="text-xs text-cyan-300" />
                      <span>Sign Up</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* AuthModal instance for LandingNav */}
      {!onOpenAuth && (
        <AuthModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          mode={modalMode}
        />
      )}
    </>
  );
}

export default LandingNav;
