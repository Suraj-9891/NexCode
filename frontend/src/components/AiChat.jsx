import React, { useState } from 'react';
import { AnimatePresence, motion } from "motion/react";
import { 
  FiSend, 
  FiFolderPlus, 
  FiFilePlus, 
  FiEdit3, 
  FiTrash2, 
  FiUser, 
  FiLoader 
} from 'react-icons/fi';
import { IoSparkles } from 'react-icons/io5';
import { RiRobot2Line } from 'react-icons/ri';
import { NexCodeIcon } from './NexCodeLogo';

const TOOL_META = {
  folder_created: { icon: FiFolderPlus, color: "text-sky-400 bg-sky-500/10 border-sky-500/20", label: "Created folder" },
  file_created: { icon: FiFilePlus, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", label: "Created file" },
  file_updated: { icon: FiEdit3, color: "text-amber-400 bg-amber-500/10 border-amber-500/20", label: "Updated file" },
  file_deleted: { icon: FiTrash2, color: "text-red-400 bg-red-500/10 border-red-500/20", label: "Deleted file" },
};

const ToolBadge = ({ toolType, detail }) => {
  const meta = TOOL_META[toolType];
  if (!meta) return null;
  const Icon = meta.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-center my-1"
    >
      <div className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${meta.color}`}>
        <Icon className="text-xs" />
        <span>{meta.label}</span>
        {detail && <span className="opacity-70">&middot; {detail}</span>}
      </div>
    </motion.div>
  );
};

function AiChat({ projectId, history = [], reloadTree }) {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const onEvent = async (toolType, data) => {
    if (typeof reloadTree === 'function') {
      reloadTree();
    }

    if (toolType === "file_created") {
      setMessages((prev) => [...prev, { role: "tool", toolType: "file_created", detail: data.file?.name }]);
    }
    if (toolType === "file_updated") {
      setMessages((prev) => [...prev, { role: "tool", toolType: "file_updated", detail: data.file?.name }]);
    }
    if (toolType === "file_deleted") {
      setMessages((prev) => [...prev, { role: "tool", toolType: "file_deleted", detail: data.file?.name }]);
    }
    if (toolType === "folder_created") {
      setMessages((prev) => [...prev, { role: "tool", toolType: "folder_created", detail: data.folder?.name }]);
    }

    if (toolType === "message") {
      const content = data?.content;
      if (!content) return;
      setMessages((prev) => {
        let copy = [...prev];
        let last = copy[copy.length - 1];
        if (last?.role === "assistant") {
          copy[copy.length - 1] = { ...last, content };
        } else {
          copy.push({ role: "assistant", content });
        }
        return copy;
      });
      return;
    }

    if (toolType === "error") {
      let errorMsg = data?.message || "AI request failed.";
      if (typeof errorMsg === "string" && (errorMsg.includes("rate-limited") || errorMsg.includes("429"))) {
        errorMsg = "DeepSeek is temporarily rate-limited upstream on OpenRouter. Please wait a few seconds and try again.";
      } else if (typeof errorMsg === "string" && errorMsg.includes("metadata:")) {
        try {
          const rawPart = errorMsg.split("metadata:")[1]?.trim();
          const parsed = JSON.parse(rawPart);
          const cleanIntro = errorMsg.split("| metadata:")[0]?.trim();
          if (parsed?.raw) {
            errorMsg = parsed.raw;
          } else if (parsed?.remedy_hint) {
            errorMsg = `${cleanIntro}\n💡 ${parsed.remedy_hint}`;
          } else {
            errorMsg = cleanIntro;
          }
        } catch {
          errorMsg = errorMsg.split("| metadata:")[0]?.trim();
        }
      }
      setMessages((prev) => [...prev, { role: "assistant", content: `⚠️ ${errorMsg}`, error: true }]);
      return;
    }
  };

  const handleChat = async () => {
    const trimmedMessage = message.trim();
    if (!trimmedMessage || loading) {
      return;
    }

    setLoading(true);
    try {
      const userMessage = { role: "user", content: trimmedMessage };
      const requestHistory = [...history, ...messages, userMessage];
      setMessages((prev) => [...prev, userMessage]);
      setMessage("");

      const response = await fetch(`${import.meta.env.VITE_SERVER_URL}/api/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        credentials: 'include',
        body: JSON.stringify({
          projectId,
          message: trimmedMessage,
          history: requestHistory,
        }),
      });

      if (!response.ok) {
        let msg = "AI Request Failed";
        try {
          const data = await response.json();
          msg = data?.message || data?.Message || msg;
        } catch {}
        throw new Error(msg);
      }

      if (!response.body) {
        throw new Error("AI streaming is not supported.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split("\n\n");
          buffer = events.pop() || "";

          for (const eventText of events) {
            if (!eventText.trim()) continue;

            let eventType = "message";
            let dataText = "";
            for (const line of eventText.split("\n")) {
              if (line.startsWith("event:")) {
                eventType = line.slice(6).trim();
              }
              if (line.startsWith("data:")) {
                dataText += line.slice(5).trim();
              }
            }

            if (!dataText) continue;

            let data;
            try {
              data = JSON.parse(dataText);
            } catch {
              data = { content: dataText };
            }

            await onEvent(eventType, data);
          }
        }
      } finally {
        reader.releaseLock();
        // Auto-trigger background dev server launch so live preview starts immediately
        try {
          fetch(`${import.meta.env.VITE_SERVER_URL || "http://localhost:8000"}/api/preview/${projectId}/start`, {
            method: "POST",
            credentials: "include"
          }).catch(() => {});
        } catch {}
      }
    } catch (error) {
      console.error("AI chat error:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleChat();
    }
  };

  return (
    <div className="flex w-80 shrink-0 flex-col border-l border-white/[0.08] bg-[#0c0c10]/95 backdrop-blur-xl">
      {/* Header */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/[0.08] px-3.5">
        <div className="flex items-center gap-2">
          <NexCodeIcon size="xs" />
          <span className="text-[12px] font-bold tracking-wider text-zinc-300">
            NexCode Agent
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>Autonomous</span>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 space-y-3.5 overflow-y-auto p-3.5 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.08)_transparent]">
        {messages.length === 0 && (
          <div className="mt-12 text-center px-2">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] text-indigo-400">
              <RiRobot2Line className="text-2xl" />
            </div>
            <p className="text-[13.5px] font-bold text-zinc-300">
              How can I assist your build?
            </p>
            <p className="mt-1 text-xs text-zinc-500 leading-relaxed">
              Describe features, request code refactoring, or ask me to generate components and endpoints.
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg, i) => {
            if (msg.role === "tool") {
              return <ToolBadge key={i} toolType={msg.toolType} detail={msg.detail} />;
            }
            const isUser = msg.role === "user";
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                className={`flex items-start gap-2.5 ${isUser ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                    isUser
                      ? "bg-white/10 text-zinc-200"
                      : "bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-xs"
                  }`}
                >
                  {isUser ? <FiUser className="text-xs" /> : <RiRobot2Line className="text-xs" />}
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed ${
                    isUser
                      ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-sm"
                      : msg.error
                      ? "border border-red-500/30 bg-red-500/10 text-red-200"
                      : "border border-white/10 bg-white/[0.03] text-zinc-300"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {loading && (
          <div className="flex items-center gap-2 pl-8 text-xs text-indigo-400">
            <FiLoader className="text-xs animate-spin" />
            <span>AI Agent is generating code...</span>
          </div>
        )}
      </div>

      {/* Input Composer */}
      <div className="border-t border-white/[0.08] p-3">
        <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.02] p-2.5 transition-colors focus-within:border-indigo-500/50 focus-within:bg-white/[0.04]">
          <textarea
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            value={message}
            placeholder="Ask AI to create or modify code... (Enter to send)"
            rows={2}
            className="flex-1 resize-none bg-transparent text-[13px] text-zinc-200 outline-none placeholder:text-zinc-600 leading-snug"
          />
          <motion.button
            onClick={handleChat}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={loading || !message.trim()}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-xs transition-opacity hover:from-indigo-500 hover:to-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            {loading ? <FiLoader className="text-xs animate-spin" /> : <FiSend className="text-xs" />}
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export default AiChat;
