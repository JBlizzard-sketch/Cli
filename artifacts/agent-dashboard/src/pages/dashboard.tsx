import React from "react";
import { ChatWindow } from "@/components/chat/chat-window";
import { ChatInput } from "@/components/chat/chat-input";
import { SystemStats } from "@/components/sidebar/system-stats";
import { QuickActions } from "@/components/sidebar/quick-actions";
import { MemoryPanel } from "@/components/sidebar/memory-panel";
import { useChat } from "@/hooks/use-chat";

function GeminiLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 2C12 2 14.5 8 20 10C14.5 12 12 18 12 18C12 18 9.5 12 4 10C9.5 8 12 2 12 2Z"
        fill="url(#logo-grad)"
      />
      <defs>
        <linearGradient id="logo-grad" x1="4" y1="2" x2="20" y2="18" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4285F4" />
          <stop offset="0.5" stopColor="#9B72CB" />
          <stop offset="1" stopColor="#D96570" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function Dashboard() {
  const {
    messages,
    isLoading,
    sendMessage,
    isSending,
    clearHistory,
    isClearing,
    connectionStatus,
    sessionId,
    totalMessages,
  } = useChat();

  return (
    <div className="flex h-screen w-full bg-[#0d1117] text-[#c9d1d9] font-sans overflow-hidden">

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 border-r border-[#21262d]">

        {/* Header */}
        <header className="h-12 border-b border-[#21262d] bg-[#161b22]/80 backdrop-blur-sm flex items-center px-5 shrink-0 sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <GeminiLogo />
            <span className="font-semibold text-sm text-[#e6edf3]">Gemini CLI</span>
            <span className="text-[#484f58] text-sm">/</span>
            <span className="text-[#8b949e] text-xs">Command Center</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#484f58] bg-[#21262d] px-2 py-1 rounded border border-[#30363d]/50">
              <span className="text-[#8b949e]">session_history.json</span>
              <span className="text-green-400">●</span>
            </div>
          </div>
        </header>

        {/* Chat Messages */}
        <ChatWindow messages={messages} isLoading={isLoading} />

        {/* Input */}
        <ChatInput
          onSend={sendMessage}
          disabled={isSending || connectionStatus !== "connected"}
        />
      </div>

      {/* Right Sidebar */}
      <aside className="w-[280px] flex-shrink-0 flex flex-col bg-[#161b22] border-l border-[#21262d]">
        <SystemStats
          connectionStatus={connectionStatus}
          sessionId={sessionId}
          totalMessages={totalMessages}
        />
        <QuickActions onClearHistory={clearHistory} isClearing={isClearing} />
        <MemoryPanel />
      </aside>
    </div>
  );
}
