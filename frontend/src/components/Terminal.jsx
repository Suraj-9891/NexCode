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

    const terminal_url = import.meta.env.VITE_TERMINAL_SERVICE_URL;

    if (!terminal_url) {
      terminal.write("\r\n\x1b[31mVITE_TERMINAL_SERVICE_URL missing\x1b[0m\r\n");
      return () => terminal.dispose();
    }

    const socket = io(terminal_url, {
      transports: ["polling", "websocket"],
      withCredentials: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 3000,
    });

    socket.on("connect", () => {
      setConnected(true);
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

    let hasShownOfflineNotice = false;
    socket.on("connect_error", () => {
      setConnected(false);
      if (!hasShownOfflineNotice) {
        hasShownOfflineNotice = true;
        terminal.write(
          `\r\n\x1b[33m[Notice] Terminal service is offline (port 8005). Run: npm run dev in backend to connect.\x1b[0m\r\n`
        );
      }
    });

    socket.on("disconnect", () => {
      setConnected(false);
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
