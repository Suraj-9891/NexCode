import React from 'react';
import { Link } from 'react-router-dom';
import { FiGithub, FiTwitter, FiLinkedin, FiMail, FiExternalLink } from 'react-icons/fi';
import { SiDiscord } from 'react-icons/si';
import { IoSparkles } from 'react-icons/io5';
import NexCodeLogo from './NexCodeLogo';
import { IoHeart } from "react-icons/io5";

function Footer() {
  const currentYear = new Date().getFullYear();

  const productLinks = [
    { name: 'Cloud Workspace', path: '/dashboard' },
    { name: 'Monaco Code Editor', path: '/#features' },
    { name: 'AI Coding Copilot', path: '/#features' },
    { name: 'Cloud Terminal', path: '/#features' },
    { name: 'Pricing & Plans', path: '/plan' },
  ];

  const resourceLinks = [
    { name: 'How It Works', path: '/#how-it-works' },
    { name: 'Platform Benefits', path: '/#benefits' },
    { name: 'Frequently Asked Questions', path: '/#faq' },
    { name: 'Backend Health Status', path: 'https://nexcode-serh.onrender.com/health', external: true },
  ];

  const companyLinks = [
    { name: 'About Us', path: '/about' },
    { name: 'Contact Support', path: '/contact' },
    { name: 'Terms of Service', path: '/terms' },
    { name: 'Privacy Policy', path: '/privacy' },
    { name: 'Refund & Cancellation', path: '/refund' },
  ];

  const socialLinks = [
    { name: 'GitHub', icon: FiGithub, href: 'https://github.com', color: 'hover:text-slate-900 dark:hover:text-white' },
    { name: 'Twitter', icon: FiTwitter, href: 'https://twitter.com', color: 'hover:text-sky-400' },
    { name: 'LinkedIn', icon: FiLinkedin, href: 'https://linkedin.com', color: 'hover:text-blue-500' },
    { name: 'Discord', icon: SiDiscord, href: 'https://discord.com', color: 'hover:text-indigo-400' },
  ];

  return (
    <footer className="w-full border-t border-slate-200/80 dark:border-white/[0.07] bg-slate-50/70 dark:bg-[#06060a] text-slate-600 dark:text-slate-400 font-sans transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-12 border-b border-slate-200/80 dark:border-white/[0.06]">
          {/* Brand Info & Mission (2 columns on large screens) */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-block" aria-label="NexCode Home">
              <NexCodeLogo size="lg" showSubtitle={true} subtitle="Cloud Workspace" />
            </Link>

            <p className="text-[13.5px] leading-relaxed text-slate-500 dark:text-slate-400 max-w-sm">
              NexCode is the next-generation AI-powered cloud IDE. Build, debug, and preview modern full-stack web applications in your browser with zero local configuration.
            </p>

            {/* Operational Status Pill */}
            <div className="pt-2">
              <a
                href="https://nexcode-serh.onrender.com/health"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-50/70 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-medium hover:border-emerald-500/40 transition-colors"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span>All Systems Operational</span>
                <FiExternalLink className="text-[10px] ml-0.5" />
              </a>
            </div>

            {/* Social Media Links */}
            <div className="flex items-center gap-2 pt-2">
              {socialLinks.map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.name}
                    className={`h-9 w-9 rounded-xl border border-slate-200/80 dark:border-white/[0.07] bg-white/80 dark:bg-white/[0.02] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-all cursor-pointer ${s.color}`}
                  >
                    <Icon className="text-[15px]" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">
              Product
            </h3>
            <ul className="space-y-2.5 text-[13.5px]">
              {productLinks.map((link) => (
                <li key={link.name}>
                  {link.path.startsWith('/#') ? (
                    <a
                      href={link.path.replace('/', '')}
                      className="hover:text-indigo-600 dark:hover:text-white transition-colors"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <Link
                      to={link.path}
                      className="hover:text-indigo-600 dark:hover:text-white transition-colors"
                    >
                      {link.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">
              Resources
            </h3>
            <ul className="space-y-2.5 text-[13.5px]">
              {resourceLinks.map((link) => (
                <li key={link.name}>
                  {link.external ? (
                    <a
                      href={link.path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-indigo-600 dark:hover:text-white transition-colors"
                    >
                      <span>{link.name}</span>
                      <FiExternalLink className="text-[11px]" />
                    </a>
                  ) : link.path.startsWith('/#') ? (
                    <a
                      href={link.path.replace('/', '')}
                      className="hover:text-indigo-600 dark:hover:text-white transition-colors"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <Link
                      to={link.path}
                      className="hover:text-indigo-600 dark:hover:text-white transition-colors"
                    >
                      {link.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Legal Links */}
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">
              Company & Legal
            </h3>
            <ul className="space-y-2.5 text-[13.5px]">
              {companyLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="hover:text-indigo-600 dark:hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Security Strip */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 dark:text-slate-500">
          <p>© {currentYear} NexCode. All rights reserved.</p>

          
<div className="flex items-center gap-4">
  <span className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
    <IoHeart className="text-sm text-pink-500" />
    <span>
      Built by <strong className="font-bold">Mr.Suraj Kumar</strong> · For high-velocity software engineering
    </span>
  </span>
</div>



        </div>
      </div>
    </footer>
  );
}

export default Footer;
