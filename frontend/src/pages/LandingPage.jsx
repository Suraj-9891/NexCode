import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FiCode, 
  FiTerminal, 
  FiEye, 
  FiFolder, 
  FiZap, 
  FiShield, 
  FiCpu, 
  FiCheck, 
  FiChevronDown, 
  FiArrowRight, 
  FiStar,
  FiClock,
  FiCloud,
  FiLayers,
  FiLogIn
} from 'react-icons/fi';
import { IoSparkles } from 'react-icons/io5';
import { RiRobot2Line, RiTerminalBoxLine, RiCodeSSlashLine, RiFlashlightLine, RiShieldCheckLine } from 'react-icons/ri';
import { FcGoogle } from 'react-icons/fc';
import { useSelector } from 'react-redux';
import PublicLayout from '../components/PublicLayout';
import HeroWorkspacePreview from '../components/HeroWorkspacePreview';
import AuthModal from '../components/AuthModal';
import { NexCodeIcon } from '../components/NexCodeLogo';

// Animation variants
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] },
  }),
};

function LandingPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { userData } = useSelector((state) => state.user);
  const [openFaq, setOpenFaq] = useState(0);

  // AuthModal visibility & mode
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');

  // Trigger AuthModal from URL search params (e.g. redirected from protected route)
  useEffect(() => {
    const authQuery = searchParams.get('auth');
    if (authQuery === 'login' || authQuery === 'signup') {
      setAuthModalMode(authQuery);
      setAuthModalOpen(true);
    }
  }, [searchParams]);

  const handleOpenAuth = (mode = 'login') => {
    if (userData) {
      navigate('/dashboard');
    } else {
      setAuthModalMode(mode);
      setAuthModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setAuthModalOpen(false);
    // Clean up query param if present
    if (searchParams.get('auth')) {
      setSearchParams({});
    }
  };

  const features = [
    {
      title: 'Monaco Editor Core',
      description: 'The industry-standard editor powering VS Code. Full syntax highlighting, multi-cursor, bracket matching, and code folding right in your browser.',
      icon: RiCodeSSlashLine,
      color: 'from-blue-500 to-indigo-600',
      badge: 'Core Engine',
    },
    {
      title: 'Autonomous AI Copilot',
      description: 'Integrated DeepSeek & Claude coding agents. Scaffold entire components, debug errors in real time, and explain complex algorithms.',
      icon: RiRobot2Line,
      color: 'from-indigo-500 to-purple-600',
      badge: 'AI Agents',
    },
    {
      title: 'Real-Time Live Sandbox',
      description: 'Instant multi-environment preview for HTML/CSS/JS and dynamic React containers with hot reload and zero wait times.',
      icon: FiEye,
      color: 'from-emerald-500 to-teal-600',
      badge: 'Live Sandbox',
    },
    {
      title: 'Embedded Cloud Terminal',
      description: 'Low-latency interactive web terminal powered by WebSockets and xterm. Execute commands, install packages, and inspect logs natively.',
      icon: RiTerminalBoxLine,
      color: 'from-amber-500 to-orange-600',
      badge: 'WebSocket Shell',
    },
    {
      title: 'Instant Cloud Persistence',
      description: 'Never lose a single line. All workspaces, files, and folder trees automatically synchronize with your cloud account and MongoDB database.',
      icon: FiCloud,
      color: 'from-sky-500 to-blue-600',
      badge: 'Zero Data Loss',
    },
    {
      title: 'Flexible AI Credits',
      description: 'Scale your AI compute on demand. Enjoy monthly free credits or upgrade with secure Razorpay checkout when you need heavy compute.',
      icon: FiZap,
      color: 'from-fuchsia-500 to-pink-600',
      badge: 'Razorpay Billing',
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Create or Open Workspace',
      desc: 'Initialize a fresh project or launch a saved workspace in under 2 seconds with zero software to install locally.',
      icon: FiFolder,
    },
    {
      num: '02',
      title: 'Code with AI Suggestions',
      desc: 'Write code with Monaco precision or ask the AI agent to generate features, fix syntax errors, and refactor logic.',
      icon: IoSparkles,
    },
    {
      num: '03',
      title: 'Execute & Preview Instantly',
      desc: 'Test your application in the integrated live browser sandbox and execute shell commands in the web terminal.',
      icon: FiEye,
    },
    {
      num: '04',
      title: 'Ship and Collaborate',
      desc: 'Keep all your work safely in the cloud, access it from any device, and manage multiple projects seamlessly.',
      icon: FiCloud,
    },
  ];

  const metrics = [
    { value: '< 50ms', label: 'Editor Keystroke Latency', desc: 'Native desktop feel' },
    { value: '100%', label: 'In-Browser Zero Config', desc: 'No local dependencies' },
    { value: '99.9%', label: 'Cloud Workspace Uptime', desc: 'Always ready when you are' },
    { value: '3x', label: 'Faster Project Prototyping', desc: 'From idea to live preview' },
  ];

  const faqs = [
    {
      q: 'What is NexCode?',
      a: 'NexCode is a cloud-based development environment that combines the Monaco code editor (the core engine behind VS Code) with an interactive web terminal, instant live previews, and autonomous AI code generation agents.',
    },
    {
      q: 'Do I need to install Node.js, Git, or VS Code on my computer?',
      a: 'No! NexCode runs entirely inside your web browser. You can develop from a low-spec laptop, Chromebook, tablet, or desktop with no setup required.',
    },
    {
      q: 'How does the AI Assistant work and what models are used?',
      a: 'NexCode integrates state-of-the-art coding LLMs including DeepSeek-Coder and Claude through low-latency AI proxies. The assistant can generate boilerplate, debug runtime errors, and provide actionable suggestions.',
    },
    {
      q: 'How do AI credits work?',
      a: 'Every user starts on the Free Developer tier with 100 AI credits monthly. If you need more generation power, you can easily top up or upgrade to the Pro plan (500 credits) with Razorpay.',
    },
    {
      q: 'Is my source code secure and private?',
      a: 'Yes. All project workspaces are isolated and authenticated via secure Google OAuth tokens and session management. Your code belongs strictly to you.',
    },
    {
      q: 'Can I test both plain HTML/JS and modern frameworks?',
      a: 'Yes! NexCode features both a live HTML/JS sandbox and containerized React rendering support, allowing you to preview complex single-page apps in real time.',
    },
  ];

  return (
    <PublicLayout onOpenAuth={handleOpenAuth}>
      {/* ======================= HERO SECTION ======================= */}
      <section className="relative pt-12 sm:pt-20 pb-20 sm:pb-28 px-4 sm:px-6 lg:px-8 text-center max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={0}
          className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-50/80 dark:bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 backdrop-blur-md mb-8 shadow-xs"
        >
          <IoSparkles className="text-cyan-400 text-sm" />
          <span>Next-Gen Cloud IDE & Autonomous AI Coding</span>
        </motion.div>

        <motion.h1
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={1}
          className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-5xl mx-auto leading-[1.12] mb-6"
        >
          Code, Build, and Deploy at the{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-500 bg-clip-text text-transparent">
            Speed of Thought
          </span>
        </motion.h1>

        <motion.p
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={2}
          className="text-base sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed mb-10"
        >
          A full-featured in-browser software workspace with Monaco editor, live sandbox previews, DeepSeek & Claude AI intelligence, and interactive cloud terminals.
        </motion.p>

        {/* Hero CTAs */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={3}
          className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 mb-16"
        >
          {userData ? (
            <>
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm sm:text-base shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
              >
                <span>Open Cloud Dashboard</span>
                <FiArrowRight className="text-sm" />
              </button>

              <Link
                to="/plan"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/80 dark:bg-white/[0.03] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.08] font-semibold text-sm sm:text-base backdrop-blur-md transition-all cursor-pointer"
              >
                <span>View Pricing & Plans</span>
                <FiArrowRight className="text-xs text-slate-400" />
              </Link>
            </>
          ) : (
            <>
              <button
                onClick={() => handleOpenAuth('signup')}
                className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm sm:text-base shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
              >
                <IoSparkles className="text-cyan-300 text-lg" />
                <span>Start Coding Free</span>
              </button>

              <button
                onClick={() => handleOpenAuth('login')}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/80 dark:bg-white/[0.03] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.08] font-semibold text-sm sm:text-base backdrop-blur-md transition-all cursor-pointer"
              >
                <FiLogIn className="text-xs" />
                <span>Log In to Account</span>
              </button>
            </>
          )}
        </motion.div>

        {/* Live Interactive Workspace Preview Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <HeroWorkspacePreview />
        </motion.div>

        {/* Trust & Metric Strips */}
        <div className="mt-16 sm:mt-24 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-left">
          {metrics.map((m, idx) => (
            <motion.div
              key={m.label}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={idx}
              className="p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-white/[0.07] bg-white/60 dark:bg-white/[0.02] backdrop-blur-xl"
            >
              <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 mb-1">
                {m.value}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white mb-0.5">
                {m.label}
              </div>
              <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                {m.desc}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ======================= FEATURES SECTION ======================= */}
      <section id="features" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-200/80 dark:border-white/[0.06]">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-3">
            Engineered for Modern Web
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
            Everything You Need to Build, Test, and Ship
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            A developer platform crafted without compromises. Get the power of desktop IDE tooling with the freedom of instant browser access.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={idx}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="group relative p-7 rounded-3xl border border-slate-200/90 dark:border-white/[0.08] bg-white/80 dark:bg-[#0c0c14]/80 backdrop-blur-xl shadow-xs hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 overflow-hidden"
              >
                {/* Accent top gradient on hover */}
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="flex items-center justify-between mb-5">
                  <div className={`h-12 w-12 rounded-2xl bg-gradient-to-tr ${feat.color} flex items-center justify-center text-white shadow-md`}>
                    <Icon className="text-2xl" />
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                    {feat.badge}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2.5">
                  {feat.title}
                </h3>
                <p className="text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {feat.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ======================= HOW IT WORKS ======================= */}
      <section id="how-it-works" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-200/80 dark:border-white/[0.06]">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-3">
            Simple 4-Step Flow
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
            How NexCode Accelerates Your Workflow
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            From zero to running full-stack code in seconds, with intelligent AI assistance at every keystroke.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={idx}
                className="relative p-6 rounded-3xl border border-slate-200/80 dark:border-white/[0.07] bg-white/60 dark:bg-white/[0.02] backdrop-blur-xl"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 rounded-lg">
                    STEP {step.num}
                  </span>
                  <div className="h-8 w-8 rounded-xl bg-slate-100 dark:bg-white/[0.05] flex items-center justify-center text-slate-700 dark:text-slate-300">
                    <Icon className="text-sm" />
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {step.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ======================= WHY NEXCODE / COMPARISON ======================= */}
      <section id="benefits" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-200/80 dark:border-white/[0.06]">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-3">
            Why Switch to Cloud
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
            Traditional Local Setup vs. NexCode
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Save hours of environment troubleshooting and start coding immediately on any device.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Traditional Setup */}
          <div className="p-8 rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-slate-100/50 dark:bg-white/[0.01]">
            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-6 flex items-center gap-2">
              <span className="text-red-500">✕</span> Traditional Local Development
            </h3>
            <ul className="space-y-4 text-[13.5px] text-slate-500 dark:text-slate-400">
              <li className="flex items-start gap-3">
                <span className="text-red-500 font-bold shrink-0 mt-0.5">✕</span>
                <span>Requires gigabytes of Node, Python, and package manager installs.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-red-500 font-bold shrink-0 mt-0.5">✕</span>
                <span>"Works on my machine" bugs and OS-specific dependency headaches.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-red-500 font-bold shrink-0 mt-0.5">✕</span>
                <span>Separate windows, manual browser refreshes, and third-party tunnel setup.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-red-500 font-bold shrink-0 mt-0.5">✕</span>
                <span>Expensive high-end hardware needed to run heavy IDEs smoothly.</span>
              </li>
            </ul>
          </div>

          {/* NexCode Setup */}
          <div className="p-8 rounded-3xl border border-indigo-500/40 bg-gradient-to-b from-indigo-50/80 to-white/90 dark:from-indigo-950/20 dark:to-[#0c0c14]/90 shadow-lg shadow-indigo-600/5">
            <h3 className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mb-6 flex items-center gap-2">
              <span className="text-emerald-500">✓</span> The NexCode Advantage
            </h3>
            <ul className="space-y-4 text-[13.5px] text-slate-700 dark:text-slate-200">
              <li className="flex items-start gap-3">
                <span className="text-emerald-500 font-bold shrink-0 mt-0.5">✓</span>
                <span>Zero installation. Runs 100% in Chrome, Edge, Safari, or Firefox.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-emerald-500 font-bold shrink-0 mt-0.5">✓</span>
                <span>Built-in DeepSeek & Claude AI code generation in the editor pane.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-emerald-500 font-bold shrink-0 mt-0.5">✓</span>
                <span>Live responsive preview and interactive web terminal side-by-side.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-emerald-500 font-bold shrink-0 mt-0.5">✓</span>
                <span>Automatic cloud synchronization—pick up where you left off anywhere.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ======================= FAQS ======================= */}
      <section id="faq" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto border-t border-slate-200/80 dark:border-white/[0.06]">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-3">
            Got Questions?
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Clear answers about architecture, pricing, security, and capabilities.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="rounded-2xl border border-slate-200/80 dark:border-white/[0.07] bg-white/70 dark:bg-white/[0.02] backdrop-blur-xl overflow-hidden transition-colors"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between p-5 text-left font-semibold text-slate-900 dark:text-white text-sm sm:text-base cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <FiChevronDown
                    className={`text-slate-400 transition-transform duration-200 shrink-0 ml-4 ${
                      isOpen ? 'rotate-180 text-indigo-500' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="px-5 pb-5 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-white/[0.04] pt-3"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* ======================= FINAL CTA BANNER ======================= */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden border border-indigo-500/30 bg-gradient-to-tr from-indigo-900/60 via-purple-900/50 to-slate-950 p-8 sm:p-14 text-center backdrop-blur-2xl shadow-2xl shadow-indigo-950/40">
          {/* Ambient nebula glow */}
          <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-96 rounded-full bg-indigo-500/25 blur-3xl" />

          <div className="relative z-10 max-w-2xl mx-auto">
            <div className="h-12 w-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto mb-5 shadow-lg shadow-indigo-500/30">
              <NexCodeIcon size="md" />
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Ready to Accelerate Your Development?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-8">
              Launch your first cloud workspace in seconds. Free tier includes 100 monthly AI credits with zero credit card required.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              {userData ? (
                <button
                  onClick={() => navigate('/dashboard')}
                  className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-white text-slate-950 font-bold text-sm sm:text-base hover:bg-slate-100 shadow-xl transition-all hover:scale-105 active:scale-100 cursor-pointer"
                >
                  <span>Open Workspace</span>
                  <FiArrowRight />
                </button>
              ) : (
                <button
                  onClick={() => handleOpenAuth('signup')}
                  className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-white text-slate-950 font-bold text-sm sm:text-base hover:bg-slate-100 shadow-xl transition-all hover:scale-105 active:scale-100 cursor-pointer"
                >
                  <IoSparkles className="text-indigo-600 text-lg" />
                  <span>Get Started Free</span>
                </button>
              )}

              <Link
                to="/plan"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-white/20 text-white hover:bg-white/10 font-semibold text-sm sm:text-base transition-colors"
              >
                Compare Plans
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Reusable AuthModal Dialog */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={handleCloseModal}
        mode={authModalMode}
      />
    </PublicLayout>
  );
}

export default LandingPage;
