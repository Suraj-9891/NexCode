import React, { useMemo, useState, useEffect, useRef } from 'react';
import { 
  FiGlobe, 
  FiRefreshCw, 
  FiExternalLink, 
  FiTerminal, 
  FiPlay, 
  FiSquare, 
  FiChevronDown, 
  FiChevronUp,
  FiCheckCircle,
  FiLoader
} from 'react-icons/fi';
import { useParams } from 'react-router-dom';

function Preview({ tree, projectId: propProjectId }) {
  const { id: urlProjectId } = useParams();
  const projectId = propProjectId || urlProjectId;

  const [devServerStatus, setDevServerStatus] = useState({ 
    running: false, 
    status: "idle", 
    port: null, 
    url: null,
    logs: [] 
  });
  const [checking, setChecking] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const iframeRef = useRef(null);
  const logsEndRef = useRef(null);
  const hasAutoStartedRef = useRef(false);

  const serverUrl = import.meta.env.VITE_SERVER_URL || "http://localhost:8000";

  // Check dev server status
  const checkDevServer = async () => {
    if (!projectId) return;
    try {
      setChecking(true);
      const res = await fetch(`${serverUrl}/api/preview/${projectId}/status`, {
        credentials: 'include'
      });
      if (res.ok) {
        const data = await res.json();
        setDevServerStatus(prev => ({ ...prev, ...data }));
      }
    } catch (err) {
      // Dev server or network offline
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkDevServer();
    // Poll dev server status every 3 seconds
    const interval = setInterval(checkDevServer, 3000);
    return () => clearInterval(interval);
  }, [projectId]);

  // Start dev server (installs packages if needed + runs dev script)
  const handleStartDevServer = async () => {
    if (!projectId || actionLoading) return;
    setActionLoading(true);
    try {
      const res = await fetch(`${serverUrl}/api/preview/${projectId}/start`, {
        method: "POST",
        credentials: "include"
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setDevServerStatus(prev => ({ ...prev, ...data }));
        }
      }
    } catch (err) {
      console.error("Failed to start dev server:", err);
    } finally {
      setActionLoading(false);
      checkDevServer();
    }
  };

  // Stop dev server
  const handleStopDevServer = async () => {
    if (!projectId || actionLoading) return;
    setActionLoading(true);
    try {
      await fetch(`${serverUrl}/api/preview/${projectId}/stop`, {
        method: "POST",
        credentials: "include"
      });
    } catch (err) {
      console.error("Failed to stop dev server:", err);
    } finally {
      setActionLoading(false);
      checkDevServer();
    }
  };

  // Auto-start once if package.json is detected in tree and dev server is not already starting/installing
  useEffect(() => {
    if (
      !projectId || 
      hasAutoStartedRef.current || 
      devServerStatus.running || 
      devServerStatus.status === "installing" || 
      devServerStatus.status === "starting" ||
      actionLoading
    ) return;

    const findPackageJson = (items = []) => {
      for (const item of items) {
        if (item.type === "file" && item.name === "package.json") return true;
        if (item.children?.length && findPackageJson(item.children)) return true;
      }
      return false;
    };

    if (findPackageJson(tree)) {
      hasAutoStartedRef.current = true;
      handleStartDevServer();
    }
  }, [tree, projectId, devServerStatus.running, devServerStatus.status, actionLoading]);

  // Auto-scroll logs drawer to bottom
  useEffect(() => {
    if (showLogs && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [showLogs, devServerStatus.logs]);

  const handleRefresh = () => {
    setIframeKey((prev) => prev + 1);
    checkDevServer();
  };

  const handleOpenExternal = () => {
    if (devServerStatus.running && projectId) {
      window.open(`${serverUrl}/preview/${projectId}/`, "_blank");
    }
  };

  // Static preview fallback (for plain HTML/CSS/JS before dev server starts)
  const srcDoc = useMemo(() => {
    let html = "";
    let css = "";
    let js = "";

    const walk = (items = []) => {
      for (const item of items) {
        if (item.type === "file") {
          if (item.name === "index.html") html = item.content || "";
          if (item.name.endsWith(".css") || item.name.endsWith("css")) css = item.content || "";
          if (item.name.endsWith(".js") || item.name.endsWith("js")) js = item.content || "";
        }
        if (item.children?.length) walk(item.children);
      }
    };

    walk(tree);

    if (!html) {
      return null;
    }

    if (css) {
      html = html.includes("</head>")
        ? html.replace("</head>", `<style>${css}</style></head>`)
        : `<style>${css}</style>${html}`;
    }

    if (js) {
      const script = `<script>\n${js}\n<\/script>`;
      html = html.includes("</body>")
        ? html.replace("</body>", `${script}</body>`)
        : html + script;
    }

    return html;
  }, [tree]);

  const isLive = Boolean(devServerStatus.running);
  const liveUrl = `${serverUrl}/preview/${projectId}/`;
  const isInstalling = devServerStatus.status === "installing";
  const isStarting = devServerStatus.status === "starting" || actionLoading;

  return (
    <div className="flex h-full w-full flex-col bg-white dark:bg-[#09090d]">
      {/* Top Browser / Status Bar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#0c0c10] px-4">
        <div className="flex items-center gap-2.5">
          <span
            className={`h-2 w-2 rounded-full ${
              isLive
                ? "bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50"
                : isInstalling || isStarting
                ? "bg-amber-400 animate-ping shadow-sm shadow-amber-400/50"
                : "bg-zinc-500"
            }`}
          />
          <span className="text-[11px] font-semibold tracking-wide text-zinc-300">
            {isLive 
              ? `Live Server (: ${devServerStatus.port || 5173})` 
              : isInstalling 
              ? "Installing Packages..." 
              : isStarting 
              ? "Booting Dev Server..." 
              : "Preview Offline"}
          </span>
        </div>

        {/* Address Bar & Actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-md bg-white/[0.04] px-3 py-1 text-[11px] text-zinc-400 font-mono border border-white/5 max-w-[240px] sm:max-w-none truncate">
            <FiGlobe className="text-xs text-indigo-400 shrink-0" />
            <span className="truncate">
              {isLive ? `/preview/${projectId}/` : "localhost:dev"}
            </span>
          </div>

          {/* Start / Stop Toggle Button */}
          {isLive ? (
            <button
              onClick={handleStopDevServer}
              disabled={actionLoading}
              title="Stop Development Server"
              className="flex h-7 items-center gap-1.5 px-2 rounded-md text-[11px] font-medium text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-colors cursor-pointer disabled:opacity-50"
            >
              <FiSquare className="text-xs" />
              <span className="hidden sm:inline">Stop</span>
            </button>
          ) : (
            <button
              onClick={handleStartDevServer}
              disabled={actionLoading || isStarting || isInstalling}
              title="Run Development Server"
              className="flex h-7 items-center gap-1.5 px-2.5 rounded-md text-[11px] font-medium text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-colors cursor-pointer disabled:opacity-50 shadow-xs shadow-emerald-500/10"
            >
              {actionLoading || isStarting || isInstalling ? (
                <FiLoader className="text-xs animate-spin" />
              ) : (
                <FiPlay className="text-xs fill-current" />
              )}
              <span className="hidden sm:inline">Run</span>
            </button>
          )}

          {/* Toggle Server Logs */}
          <button
            onClick={() => setShowLogs(v => !v)}
            title={showLogs ? "Hide Server Logs" : "Show Server Logs"}
            className={`flex h-7 items-center gap-1 px-2 rounded-md text-[11px] transition-colors cursor-pointer border ${
              showLogs 
                ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30" 
                : "text-zinc-400 hover:bg-white/10 hover:text-white border-transparent"
            }`}
          >
            <FiTerminal className="text-xs" />
            <span className="hidden md:inline">Logs</span>
            {showLogs ? <FiChevronUp className="text-xs" /> : <FiChevronDown className="text-xs" />}
          </button>

          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            title="Refresh preview"
            className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <FiRefreshCw className={`text-xs ${checking ? "animate-spin" : ""}`} />
          </button>

          {/* Open in New Window */}
          {isLive && (
            <button
              onClick={handleOpenExternal}
              title="Open in new window"
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <FiExternalLink className="text-xs" />
            </button>
          )}
        </div>
      </div>

      {/* Main Preview Frame */}
      <div className="min-h-0 flex-1 bg-white relative flex flex-col">
        <div className="flex-1 h-full w-full relative">
          {isLive ? (
            <iframe
              key={iframeKey}
              ref={iframeRef}
              title="Project Live Preview"
              src={liveUrl}
              sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"
              className="h-full w-full border-0"
            />
          ) : srcDoc ? (
            <iframe
              key={`static-${iframeKey}`}
              title="Project Static Preview"
              srcDoc={srcDoc}
              sandbox="allow-scripts allow-forms allow-modals"
              className="h-full w-full border-0"
            />
          ) : (
            /* Interactive Dev Server Launcher Card */
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#0d0d12] p-6 text-center text-zinc-400">
              <div className="relative mb-5">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-500/20 to-purple-500/10 text-indigo-400 shadow-xl shadow-indigo-500/10">
                  {actionLoading || isInstalling || isStarting ? (
                    <FiLoader className="text-3xl animate-spin text-indigo-400" />
                  ) : (
                    <FiPlay className="text-2xl fill-indigo-400 ml-1" />
                  )}
                </div>
              </div>

              <h3 className="text-base font-bold text-white mb-2">
                {isInstalling 
                  ? "Installing Dependencies..." 
                  : isStarting 
                  ? "Starting Development Server..." 
                  : "Development Server Ready to Launch"}
              </h3>

              <p className="text-[13px] text-zinc-400 max-w-md leading-relaxed mb-6">
                {isInstalling 
                  ? "Running 'npm install' in the workspace. Live preview will automatically connect once packages are installed."
                  : isStarting 
                  ? "Launching 'npm run dev' on your allocated port. Stand by for the preview handshake..."
                  : "Click below to auto-install dependencies and start your live Vite / React development server:"}
              </p>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 mb-6">
                <button
                  type="button"
                  onClick={handleStartDevServer}
                  disabled={actionLoading || isStarting || isInstalling}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white px-5 py-2.5 text-xs font-semibold shadow-lg shadow-indigo-500/25 transition-all cursor-pointer disabled:opacity-50"
                >
                  {actionLoading || isStarting || isInstalling ? (
                    <>
                      <FiLoader className="text-sm animate-spin" />
                      <span>Starting Server...</span>
                    </>
                  ) : (
                    <>
                      <FiPlay className="text-sm fill-current" />
                      <span>Start Live Server</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowLogs(v => !v)}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] hover:bg-white/10 text-zinc-300 px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer"
                >
                  <FiTerminal className="text-sm" />
                  <span>{showLogs ? "Hide Logs" : "View Logs"}</span>
                </button>
              </div>

              {/* Terminal command hint */}
              <p className="text-[11px] text-zinc-500 flex items-center gap-1.5">
                <span>Or run manually in the terminal:</span>
                <code className="rounded bg-white/5 px-2 py-0.5 font-mono text-[11px] text-indigo-300 border border-white/10">
                  npm run dev
                </code>
              </p>
            </div>
          )}
        </div>

        {/* Expandable Live Server Logs Drawer */}
        {showLogs && (
          <div className="h-48 border-t border-white/[0.1] bg-[#0a0a0f] text-zinc-300 flex flex-col font-mono text-xs shrink-0">
            <div className="flex h-7 items-center justify-between border-b border-white/[0.06] px-3 bg-[#0e0e14] text-[11px] text-zinc-400">
              <div className="flex items-center gap-2">
                <FiTerminal className="text-indigo-400" />
                <span className="font-semibold text-zinc-300">Dev Server Output Logs</span>
              </div>
              <button
                onClick={() => setShowLogs(false)}
                className="text-zinc-500 hover:text-white cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2.5 space-y-1 font-mono text-[11.5px] leading-relaxed text-zinc-300 select-text">
              {devServerStatus.logs && devServerStatus.logs.length > 0 ? (
                devServerStatus.logs.map((line, idx) => (
                  <div key={idx} className="whitespace-pre-wrap break-all">
                    {line}
                  </div>
                ))
              ) : (
                <div className="text-zinc-600 italic">No output received yet. Click 'Start Live Server' to launch.</div>
              )}
              <div ref={logsEndRef} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Preview;
