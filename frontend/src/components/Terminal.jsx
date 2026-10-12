import React, { useEffect, useRef, useState } from 'react';
import { Terminal as XTerminal } from "@xterm/xterm";
import { FitAddon } from '@xterm/addon-fit';
import "@xterm/xterm/css/xterm.css";
import { io } from "socket.io-client";
import { FiTrash2 } from "react-icons/fi";

function Terminal({ projectId, userId }) {
  const containerRef = useRef();
  const terminalRef = useRef();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!projectId || !userId) return;

    const terminal = new XTerminal({
      cursorBlink: true,
      cursorStyle: "block",
      fontSize: 13,
      fontFamily: "JetBrains Mono, Menlo, Monaco, Consolas, monospace",
      lineHeight: 1.25,
      scrollback: 5000,
      theme: {
        background: "#0c0c10",
        foreground: "#d4d4d4",
        cursor: "#818cf8",
        selectionBackground: "#312e81",
        black: "#000000",
        red: "#ef4444",
        green: "#22c55e",
        yellow: "#eab308",
        blue: "#6366f1",
        magenta: "#a855f7",
        cyan: "#06b6d4",
        white: "#f8fafc",
      },
    });

    const fitAddon = new FitAddon();
    terminal.loadAddon(fitAddon);
    terminal.open(containerRef.current);
    terminalRef.current = terminal;

    const fitTerminal = () => {
      try {
        fitAddon.fit();
      } catch (error) {
        console.error("Fit terminal error:", error);
      }
    };
    fitTerminal();

    const resolveTerminalUrl = () => {
      let url = import.meta.env.VITE_TERMINAL_SERVICE_URL || import.meta.env.VITE_SERVER_URL;
      if (!url && typeof window !== "undefined") {
        url = window.location.origin;
      }
      if (!url) return "";

      url = url.trim().replace(/\/+$/, "");

      // In cloud production (HTTPS / onrender.com / railway / fly / vercel),
      // strip internal microservice port suffixes (e.g. :8005 or :8009) that cannot be accessed directly
      if (url.startsWith("https://") || url.includes("onrender.com")) {
        try {
          const parsed = new URL(url);
          if (parsed.port && parsed.port !== "443" && parsed.port !== "80") {
            console.warn(`[Terminal] Stripping internal port :${parsed.port} from public URL ${url} - routing via Gateway`);
            parsed.port = "";
            url = parsed.origin;
          }
        } catch {}
      }

      return url;
    };

    const terminal_url = resolveTerminalUrl();

    if (!terminal_url) {
      terminal.write("\r\n\x1b[31m[Error] Terminal connection URL not configured (VITE_SERVER_URL or VITE_TERMINAL_SERVICE_URL missing)\x1b[0m\r\n");
      return () => terminal.dispose();
    }

    const socket = io(terminal_url, {
      transports: ["polling", "websocket"],
      withCredentials: true,
      reconnectionAttempts: 25,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 4000,
      timeout: 20000,
    });

    let hasShownConnectingNotice = false;

    socket.on("connect", () => {
      setConnected(true);
      hasShownConnectingNotice = false;
      fitTerminal();
      socket.emit("terminal:init", { projectId, userId, rows: terminal.rows, cols: terminal.cols });
    });

    socket.on("terminal:data", (data) => {
      terminal.write(String(data || ""));
    });

    socket.on("terminal:ready", () => {
      fitTerminal();
      socket.emit("terminal:resize", { rows: terminal.rows, cols: terminal.cols });
      terminal.focus();
    });

    const input = terminal.onData((data) => {
      if (!socket.connected) return;
      socket.emit("terminal:write", data);
    });

    const resizeTerminal = () => {
      fitTerminal();
      if (!socket.connected) return;
      socket.emit("terminal:resize", { cols: terminal.cols, rows: terminal.rows });
    };

    window.addEventListener("resize", resizeTerminal);

    const resizeObserver = new ResizeObserver(resizeTerminal);
    resizeObserver.observe(containerRef.current);

    const focusTerminal = () => {
      terminal.focus();
    };

    containerRef.current.addEventListener("click", focusTerminal);

    socket.on("connect_error", (err) => {
      setConnected(false);
      if (!hasShownConnectingNotice) {
        hasShownConnectingNotice = true;
        terminal.write(
          `\r\n\x1b[33m[Notice] Connecting to Terminal service via Gateway (${terminal_url})...\x1b[0m\r\n`
        );
      }
    });

    socket.io.on("reconnect_failed", () => {
      terminal.write(
        `\r\n\x1b[31m[Error] Terminal service is currently unreachable. Please check backend status.\x1b[0m\r\n`
      );
    });

    socket.on("disconnect", (reason) => {
      setConnected(false);
      if (reason === "io server disconnect") {
        socket.connect();
      }
    });

    return () => {
      window?.removeEventListener("resize", resizeTerminal);
      resizeObserver.disconnect();
      containerRef?.current?.removeEventListener("click", focusTerminal);
      input.dispose();
      socket.disconnect();
      terminal.dispose();
    };
  }, [projectId, userId]);

  const clearTerminal = () => {
    const terminal = terminalRef.current;
    if (!terminal) return;
    terminal.clear();
    terminal.write("\x1b[2J\x1b[H");
    terminal.focus();
  };

  return (
    <div className="flex h-full flex-col bg-[#0c0c10]">
      <div className="flex h-7 shrink-0 items-center justify-between border-b border-white/[0.05] px-3">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              connected ? "bg-emerald-400 animate-pulse" : "bg-amber-500"
            }`}
          />
          <span className="text-[11px] font-mono text-zinc-400">
            {connected ? "status: connected" : "status: disconnected"}
          </span>
        </div>
        <button
          onClick={clearTerminal}
          title="Clear Terminal Output"
          className="flex h-5 w-5 items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <FiTrash2 className="text-xs" />
        </button>
      </div>

      <div ref={containerRef} className="min-h-0 flex-1 cursor-text overflow-hidden p-1" />
    </div>
  );
}

export default Terminal;
