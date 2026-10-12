import React, { useMemo, useState, useEffect, useRef } from 'react';
import { FiGlobe, FiRefreshCw, FiExternalLink, FiTerminal, FiCpu } from 'react-icons/fi';
import { useParams } from 'react-router-dom';

function Preview({ tree, projectId: propProjectId }) {
  const { id: urlProjectId } = useParams();
  const projectId = propProjectId || urlProjectId;

  const [devServerStatus, setDevServerStatus] = useState({ running: false, port: null, url: null });
  const [checking, setChecking] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const iframeRef = useRef(null);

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
        setDevServerStatus(data);
      }
    } catch (err) {
      // Dev server or network offline
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkDevServer();
    // Poll dev server status every 3.5 seconds
    const interval = setInterval(checkDevServer, 3500);
    return () => clearInterval(interval);
  }, [projectId]);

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

  const isLive = devServerStatus.running;
  const liveUrl = `${serverUrl}/preview/${projectId}/`;

  return (
    <div className="flex h-full w-full flex-col bg-white dark:bg-[#09090d]">
      {/* Mock Browser URL Bar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#0c0c10] px-4">
        <div className="flex items-center gap-2.5">
          <span
            className={`h-2 w-2 rounded-full ${
              isLive
                ? "bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50"
                : "bg-amber-500"
            }`}
          />
          <span className="text-[11px] font-semibold tracking-wide text-zinc-300">
            {isLive ? `Live Server (: ${devServerStatus.port || 5173})` : "Preview Sandbox"}
          </span>
        </div>

        {/* Address Bar */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-md bg-white/[0.04] px-3 py-1 text-[11px] text-zinc-400 font-mono border border-white/5 max-w-[280px] sm:max-w-none truncate">
            <FiGlobe className="text-xs text-indigo-400 shrink-0" />
            <span className="truncate">
              {isLive ? `/preview/${projectId}/` : "localhost:dev"}
            </span>
          </div>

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
      <div className="min-h-0 flex-1 bg-white relative">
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
          /* Empty / Waiting for dev server banner */
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#0d0d12] p-6 text-center text-zinc-400">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400 mb-4 shadow-lg shadow-indigo-500/5">
              <FiTerminal className="text-2xl" />
            </div>
            <h3 className="text-[15px] font-bold text-white mb-2">Development Server Offline</h3>
            <p className="text-[12.5px] text-zinc-400 max-w-sm leading-relaxed mb-4">
              To launch your React, Vite, or full-stack application, run the development script in the integrated terminal:
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 font-mono text-xs text-indigo-300">
              <span className="text-zinc-500">$</span>
              <span>npm run dev</span>
            </div>
            <p className="mt-4 text-[11px] text-zinc-500">
              The preview will automatically connect once the server is listening.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Preview;
