import React from 'react';
import LandingNav from './LandingNav';
import Footer from './Footer';

function PublicLayout({ children, onOpenAuth }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#07070c] dark:text-slate-100 font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-300">
      <LandingNav onOpenAuth={onOpenAuth} />
      <main className="flex-1 relative overflow-hidden">
        {/* Ambient Top Background Glows */}
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-indigo-500/20 via-purple-500/15 to-sky-500/15 blur-[140px] dark:from-indigo-600/15 dark:via-purple-600/10 dark:to-transparent" />
        <div className="pointer-events-none absolute top-1/3 -right-40 h-[450px] w-[450px] rounded-full bg-blue-500/10 blur-[130px] dark:bg-blue-600/10" />
        <div className="pointer-events-none absolute top-2/3 -left-40 h-[400px] w-[400px] rounded-full bg-violet-500/10 blur-[120px] dark:bg-violet-600/10" />

        {/* Subtle dot pattern grid */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:32px_32px] opacity-40 dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] dark:opacity-20" />

        <div className="relative z-10">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default PublicLayout;
