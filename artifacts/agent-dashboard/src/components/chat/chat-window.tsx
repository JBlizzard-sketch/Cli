import React, { useRef, useEffect } from "react";
import { ChatMessage } from "./chat-message";
import { Loader2, CalendarDays, RefreshCw } from "lucide-react";
import { format, isToday, isYesterday, isSameDay } from "date-fns";
import type { SessionMessage } from "@workspace/api-client-react/src/generated/api.schemas";

interface ChatWindowProps {
  messages: SessionMessage[];
  isLoading: boolean;
}

function GeminiStarIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M24 4C24 4 29 18 40 22C29 26 24 40 24 40C24 40 19 26 8 22C19 18 24 4 24 4Z"
        fill="url(#gemini-star-grad)"
      />
      <defs>
        <linearGradient id="gemini-star-grad" x1="8" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4285F4" />
          <stop offset="0.5" stopColor="#9B72CB" />
          <stop offset="1" stopColor="#D96570" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function formatDateLabel(date: Date): string {
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "EEEE, MMMM d, yyyy");
}

function DateSeparator({ date }: { date: Date }) {
  return (
    <div className="flex items-center gap-3 px-4 py-4 select-none">
      <div className="flex-1 h-px bg-[#21262d]" />
      <div className="flex items-center gap-1.5 text-[10px] font-medium text-[#484f58] uppercase tracking-widest">
        <CalendarDays className="w-3 h-3" />
        {formatDateLabel(date)}
      </div>
      <div className="flex-1 h-px bg-[#21262d]" />
    </div>
  );
}

function SessionSeparator({ sessionId, index }: { sessionId: string; index: number }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 select-none">
      <div className="flex-1 h-px bg-[#21262d]/60 border-dashed" style={{ borderTop: "1px dashed #30363d" }} />
      <div className="flex items-center gap-1.5 text-[9px] font-mono text-[#484f58] bg-[#161b22] px-2 py-1 rounded border border-[#21262d]">
        <RefreshCw className="w-2.5 h-2.5" />
        Session #{index} · {sessionId.slice(0, 8)}
      </div>
      <div className="flex-1" style={{ borderTop: "1px dashed #30363d" }} />
    </div>
  );
}

interface MessageGroup {
  type: "date" | "session" | "message";
  key: string;
  date?: Date;
  sessionId?: string;
  sessionIndex?: number;
  message?: SessionMessage;
}

function buildGroups(messages: SessionMessage[]): MessageGroup[] {
  const groups: MessageGroup[] = [];
  let lastDate: Date | null = null;
  let lastSessionId: string | null = null;
  const sessionOrder: string[] = [];

  for (const msg of messages) {
    const msgDate = new Date(msg.timestamp);
    const sessionId = msg.sessionId ?? "unknown";

    // Track session order
    if (!sessionOrder.includes(sessionId)) {
      sessionOrder.push(sessionId);
    }
    const sessionIndex = sessionOrder.indexOf(sessionId) + 1;

    // Date separator
    if (!lastDate || !isSameDay(msgDate, lastDate)) {
      groups.push({ type: "date", key: `date-${msgDate.toDateString()}`, date: msgDate });
      lastDate = msgDate;
      // After a date change, always show session separator too
      lastSessionId = null;
    }

    // Session separator (only when session changes)
    if (sessionId !== lastSessionId) {
      if (lastSessionId !== null) {
        // Only show separator when switching sessions (not the very first)
        groups.push({
          type: "session",
          key: `session-${sessionId}-${groups.length}`,
          sessionId,
          sessionIndex,
        });
      }
      lastSessionId = sessionId;
    }

    groups.push({ type: "message", key: msg.id, message: msg });
  }

  return groups;
}

export function ChatWindow({ messages, isLoading }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground h-full">
        <Loader2 className="w-7 h-7 animate-spin mb-3 text-blue-400" />
        <p className="text-sm">Loading session history...</p>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground h-full space-y-5">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-900/30 to-purple-900/30 border border-blue-500/20 flex items-center justify-center shadow-[0_0_40px_rgba(66,133,244,0.15)]">
          <GeminiStarIcon />
        </div>
        <div className="text-center space-y-2">
          <p className="font-semibold text-[#e6edf3] text-lg tracking-tight">Gemini CLI is ready</p>
          <p className="text-sm text-[#8b949e] max-w-sm text-center leading-relaxed">
            All messages, commands, and outputs are persisted to{" "}
            <code className="text-xs bg-[#21262d] px-1.5 py-0.5 rounded text-blue-300">
              session_history.json
            </code>{" "}
            in your project folder.
          </p>
        </div>
        <div className="flex gap-3 text-xs text-[#484f58] font-mono">
          <span>↑ Send a message</span>
          <span>·</span>
          <span>→ Run a command</span>
        </div>
      </div>
    );
  }

  const groups = buildGroups(messages);

  return (
    <div className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth pb-4">
      <div className="flex flex-col max-w-4xl mx-auto w-full">
        {groups.map((group) => {
          if (group.type === "date") {
            return <DateSeparator key={group.key} date={group.date!} />;
          }
          if (group.type === "session") {
            return (
              <SessionSeparator
                key={group.key}
                sessionId={group.sessionId!}
                index={group.sessionIndex!}
              />
            );
          }
          return <ChatMessage key={group.key} message={group.message!} />;
        })}
        <div ref={bottomRef} className="h-4 flex-shrink-0" />
      </div>
    </div>
  );
}
