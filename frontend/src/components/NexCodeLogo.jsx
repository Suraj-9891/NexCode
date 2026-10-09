import React from 'react';

/**
 * Modern, premium NexCode icon combining coding brackets (</>) with an AI spark motif.
 */
export function NexCodeIcon({ size = "md", className = "" }) {
  const sizeMap = {
    xs: "h-5 w-5 rounded-md",
    sm: "h-6 w-6 rounded-lg",
    md: "h-8 w-8 rounded-xl",
    lg: "h-9 w-9 rounded-xl",
    xl: "h-12 w-12 rounded-2xl",
    "2xl": "h-16 w-16 rounded-2xl",
  };

  const containerClass = sizeMap[size] || sizeMap.md;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/25 ring-1 ring-white/20 select-none overflow-hidden ${containerClass} ${className}`}
      style={{
        background: "linear-gradient(135deg, #4f46e5 0%, #6366f1 45%, #7c3aed 100%)",
      }}
      aria-label="NexCode Logo"
    >
      {/* Ambient glass highlight */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/20 via-transparent to-transparent opacity-60" />

      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full p-[18%]"
      >
        <defs>
          <linearGradient id="nexcode-slash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
        </defs>

        {/* Left code bracket < */}
        <path
          d="M10 11.5L5.5 16L10 20.5"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Center dynamic coding slash / */}
        <path
          d="M18 9.5L13.5 22.5"
          stroke="url(#nexcode-slash)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Right code bracket > */}
        <path
          d="M22 11.5L26.5 16L22 20.5"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* AI Neural Sparkle in top-right */}
        <path
          d="M23 4.5C23 5.8 24.1 6.8 25.5 6.8C24.1 6.8 23 7.8 23 9.1C23 7.8 21.9 6.8 20.5 6.8C21.9 6.8 23 5.8 23 4.5Z"
          fill="#38bdf8"
        />
      </svg>
    </div>
  );
}

/**
 * Full NexCode brand lockup: Logo Icon + Typography.
 */
export function NexCodeLogo({
  size = "md",
  showSubtitle = false,
  subtitle = "Cloud Workspace",
  className = "",
  textClassName = "",
  onClick,
}) {
  const textSizes = {
    sm: "text-[13.5px]",
    md: "text-[15px]",
    lg: "text-[16.5px]",
    xl: "text-[20px]",
    "2xl": "text-[24px]",
  };

  const currentTextSize = textSizes[size] || textSizes.md;

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 shrink-0 ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      <NexCodeIcon size={size} />

      <div className="flex flex-col leading-none">
        <span
          className={`font-bold tracking-tight text-slate-900 dark:text-white ${currentTextSize} ${textClassName}`}
        >
          Nex<span className="text-indigo-600 dark:text-indigo-400">Code</span>
        </span>

        {showSubtitle && (
          <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 tracking-wider uppercase mt-1">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}

export default NexCodeLogo;
