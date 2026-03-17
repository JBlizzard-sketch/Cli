import React from "react";
import { Activity, Cpu, Server, Clock } from "lucide-react";
import { useSystem } from "@/hooks/use-system";
import { formatUptime } from "@/lib/utils";
import { ConnectionStatus } from "@/hooks/use-events";

interface SystemStatsProps {
  connectionStatus: ConnectionStatus;
  sessionId?: string;
  totalMessages?: number;
}

export function SystemStats({ connectionStatus, sessionId, totalMessages }: SystemStatsProps) {
  const { data: stats, isLoading } = useSystem();

  const statusColor =
    connectionStatus === "connected"
      ? "bg-green-400"
      : connectionStatus === "connecting"
      ? "bg-yellow-400"
      : "bg-red-500";

  const statusLabel =
    connectionStatus === "connected"
      ? "Live"
      : connectionStatus === "connecting"
      ? "Connecting"
      : "Offline";

  return (
    <div className="p-4 border-b border-[#21262d] bg-[#161b22]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="relative flex h-2 w-2">
            {connectionStatus === "connected" && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-60" />
            )}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${statusColor}`} />
          </div>
          <span className="text-xs font-medium text-[#8b949e]">{statusLabel}</span>
        </div>

        {sessionId && (
          <span className="text-[10px] font-mono text-[#484f58] truncate max-w-[100px]" title={sessionId}>
            #{sessionId.slice(0, 8)}
          </span>
        )}
      </div>

      {/* Stats grid */}
      {isLoading ? (
        <div className="space-y-2.5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex justify-between animate-pulse">
              <div className="h-3 w-16 bg-[#21262d] rounded" />
              <div className="h-3 w-20 bg-[#21262d] rounded" />
            </div>
          ))}
        </div>
      ) : stats ? (
        <div className="space-y-2.5 text-xs font-mono">
          <StatRow icon={<Server className="w-3 h-3" />} label="OS" value={stats.os} />
          <StatRow icon={<Cpu className="w-3 h-3" />} label="CPU" value={`${stats.cpuCores} cores`} />
          <StatRow
            icon={<Activity className="w-3 h-3" />}
            label="Memory"
            value={`${(stats.freeMemoryMb / 1024).toFixed(1)} / ${(stats.totalMemoryMb / 1024).toFixed(1)} GB`}
          />
          <StatRow
            icon={<Clock className="w-3 h-3" />}
            label="Uptime"
            value={formatUptime(stats.uptimeSeconds)}
          />
        </div>
      ) : null}

      {totalMessages !== undefined && (
        <div className="mt-3 pt-3 border-t border-[#21262d]/60 flex items-center justify-between text-[10px] text-[#484f58]">
          <span>Session messages</span>
          <span className="font-mono text-[#8b949e]">{totalMessages}</span>
        </div>
      )}
    </div>
  );
}

function StatRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5 text-[#484f58] shrink-0">
        {icon}
        <span>{label}</span>
      </div>
      <span className="text-[#8b949e] text-right truncate">{value}</span>
    </div>
  );
}
