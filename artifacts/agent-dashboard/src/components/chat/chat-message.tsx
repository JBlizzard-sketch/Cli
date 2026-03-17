import React from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { formatDistanceToNow, format, isToday } from "date-fns";
import { User, Terminal, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SessionMessage } from "@workspace/api-client-react/src/generated/api.schemas";

interface ChatMessageProps {
  message: SessionMessage;
}

function GeminiIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 2C12 2 14.5 8 20 10C14.5 12 12 18 12 18C12 18 9.5 12 4 10C9.5 8 12 2 12 2Z"
        fill="url(#gemini-gradient)"
      />
      <defs>
        <linearGradient id="gemini-gradient" x1="4" y1="2" x2="20" y2="18" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4285F4" />
          <stop offset="0.5" stopColor="#9B72CB" />
          <stop offset="1" stopColor="#D96570" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function formatTimestamp(timestamp: string): { short: string; full: string } {
  const date = timestamp ? new Date(timestamp) : null;
  if (!date || isNaN(date.getTime())) {
    return { short: "--:--", full: "Unknown time" };
  }
  const full = format(date, "MMM d, yyyy 'at' HH:mm:ss");
  const short = isToday(date)
    ? format(date, "HH:mm")
    : formatDistanceToNow(date, { addSuffix: true });
  return { short, full };
}

export function ChatMessage({ message }: ChatMessageProps) {
  const { type, content, timestamp } = message;
  const { short, full } = formatTimestamp(timestamp);

  if (type === "work") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 px-4 py-2.5 my-0.5 mx-4 bg-blue-500/5 rounded-lg border border-blue-500/15 text-muted-foreground text-sm"
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400 shrink-0" />
        <span className="italic text-blue-300/80 flex-1">{content}</span>
        <span className="text-[10px] text-[#484f58] font-mono shrink-0" title={full}>{short}</span>
      </motion.div>
    );
  }

  if (type === "output") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        className="my-3 mx-4"
      >
        <div className="flex items-center gap-2 mb-1.5 text-xs font-mono text-[#484f58] px-1">
          <Terminal className="w-3.5 h-3.5" />
          <span>Terminal Output</span>
          <span className="ml-auto" title={full}>{short}</span>
        </div>
        <div className="bg-[#0a0e1a] border border-[#21262d] rounded-lg overflow-x-auto">
          <pre className="text-xs leading-relaxed text-[#8b949e] p-4 font-mono whitespace-pre-wrap break-words">
            <code>{content}</code>
          </pre>
        </div>
      </motion.div>
    );
  }

  const isUser = type === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex gap-4 px-4 py-5 group",
        isUser ? "bg-transparent" : "bg-[#0d1117] border-y border-[#21262d]/60"
      )}
    >
      <div className="flex-shrink-0 mt-0.5">
        {isUser ? (
          <div className="w-8 h-8 rounded-full bg-[#21262d] border border-[#30363d] flex items-center justify-center">
            <User className="w-4 h-4 text-[#8b949e]" />
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-900/60 to-purple-900/60 border border-blue-500/30 flex items-center justify-center shadow-[0_0_12px_rgba(66,133,244,0.2)]">
            <GeminiIcon />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1.5">
          <span
            className={cn(
              "font-semibold text-sm",
              isUser
                ? "text-[#c9d1d9]"
                : "bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"
            )}
          >
            {isUser ? "You" : "Gemini"}
          </span>
          <span
            className="text-[11px] text-[#484f58] font-mono cursor-default"
            title={full}
          >
            {short}
          </span>
        </div>

        <div className={cn("text-sm leading-relaxed", isUser ? "text-[#c9d1d9]" : "text-[#adbac7]")}>
          {isUser ? (
            <p className="whitespace-pre-wrap">{content}</p>
          ) : (
            <div className="prose prose-invert max-w-none prose-p:leading-relaxed prose-p:my-2 prose-pre:bg-[#0a0e1a] prose-pre:border prose-pre:border-[#21262d] prose-pre:rounded-lg prose-code:text-[#e6edf3] prose-a:text-blue-400 prose-sm">
              <ReactMarkdown>{content}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
