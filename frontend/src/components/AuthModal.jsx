import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FcGoogle } from 'react-icons/fc';
import { FiX, FiLoader } from 'react-icons/fi';
import { IoSparkles } from 'react-icons/io5';
import { RiRobot2Line, RiTerminalBoxLine, RiCodeSSlashLine } from 'react-icons/ri';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../../firebase';
import { login } from '../features/login';
import { setUserData } from '../redux/userSlice';
import { NexCodeIcon } from './NexCodeLogo';

function AuthModal({ isOpen, onClose, mode = 'login' }) {
  const [currentMode, setCurrentMode] = useState(mode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Keep internal mode in sync with prop
  useEffect(() => {
    setCurrentMode(mode);
    setError('');
  }, [mode, isOpen]);

  // Handle ESC key press to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // Prevent background scrolling while modal is open
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const handleGoogleAuth = async () => {
    try {
      setLoading(true);
      setError('');
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();
      const data = await login(token);
      if (data) {
        dispatch(setUserData(data));
        onClose();
        navigate('/dashboard');
      } else {
        setError('Authentication server response failed. Please try again.');
      }
    } catch (err) {
      console.error('Google Auth Error:', err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message || 'Authentication encountered an error.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop Blur Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-md transition-opacity"
        />

        {/* Modal Dialog Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-md rounded-3xl border border-slate-200/90 dark:border-white/[0.1] bg-white/95 dark:bg-[#0d0d15]/95 p-7 sm:p-9 text-center shadow-2xl shadow-indigo-950/30 dark:shadow-black/80 backdrop-blur-2xl z-10 overflow-hidden font-sans"
        >
          {/* Top Ambient Glow inside card */}
          <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-72 rounded-full bg-indigo-500/15 blur-2xl dark:bg-indigo-500/20" />

          {/* Close Button */}
          <button
            onClick={onClose}
            aria-label="Close authentication modal"
            className="absolute top-4.5 right-4.5 flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.04] text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/[0.08] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <FiX className="text-base" />
          </button>

          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-50/80 px-3.5 py-1 text-[11.5px] font-semibold text-indigo-600 backdrop-blur-sm dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-300 mb-5">
            <IoSparkles className="text-indigo-500 text-xs" />
            <span>
              {currentMode === 'signup'
                ? 'Create Your Cloud Workspace'
                : 'Next-Gen Autonomous Cloud IDE'}
            </span>
          </div>

          {/* Logo badge with pulse */}
          <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center">
            <span className="absolute inset-0 rounded-2xl bg-indigo-500/25 blur-md animate-pulse dark:bg-indigo-400/30" />
            <NexCodeIcon size="xl" className="shadow-lg ring-2 ring-indigo-500/20" />
          </div>

          {/* Headline & Description */}
          <h2 className="mb-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[25px]">
            {currentMode === 'signup' ? 'Get Started with NexCode' : 'Welcome to NexCode'}
          </h2>

          <p className="mb-6 text-[13.5px] leading-relaxed text-slate-500 dark:text-slate-400">
            {currentMode === 'signup'
              ? 'Create your free account to access Monaco code workspaces and 100 monthly AI credits.'
              : 'Sign in to access your projects, collaborate with autonomous AI agents, and build faster.'}
          </p>

          {/* Error message feedback */}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs font-medium text-left">
              {error}
            </div>
          )}

          {/* Google Sign In / Sign Up Button */}
          <motion.button
            whileHover={{ scale: 1.015, y: -1 }}
            whileTap={{ scale: 0.985 }}
            onClick={handleGoogleAuth}
            disabled={loading}
            className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl border border-slate-200/90 bg-white py-3.5 px-4 text-[14px] font-semibold text-slate-800 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md hover:shadow-slate-200/60 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/[0.1] dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 dark:hover:shadow-none cursor-pointer"
          >
            {loading ? (
              <FiLoader className="text-lg animate-spin text-slate-600 dark:text-slate-900" />
            ) : (
              <FcGoogle className="text-xl transition-transform duration-200 group-hover:scale-110" />
            )}
            <span>
              {loading
                ? 'Authenticating...'
                : currentMode === 'signup'
                ? 'Sign Up with Google'
                : 'Continue with Google'}
            </span>
          </motion.button>

          {/* Toggle between Login and Signup modes */}
          <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            {currentMode === 'signup' ? (
              <span>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setCurrentMode('login')}
                  className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Log In
                </button>
              </span>
            ) : (
              <span>
                Don't have an account yet?{' '}
                <button
                  type="button"
                  onClick={() => setCurrentMode('signup')}
                  className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Sign Up Free
                </button>
              </span>
            )}
          </div>

          {/* Feature Highlights Pills */}
          <div className="mt-6 grid grid-cols-3 gap-2 border-t border-slate-200/60 pt-4.5 text-[11px] text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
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

          {/* Legal disclaimer */}
          <p className="mt-5 text-[11px] text-slate-400 dark:text-slate-500">
            By continuing, you agree to our{' '}
            <Link
              to="/terms"
              onClick={onClose}
              className="underline underline-offset-2 hover:text-slate-600 dark:hover:text-slate-300"
            >
              Terms
            </Link>{' '}
            &{' '}
            <Link
              to="/privacy"
              onClick={onClose}
              className="underline underline-offset-2 hover:text-slate-600 dark:hover:text-slate-300"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export default AuthModal;
