import React from "react";
import { Play, FlaskConical, Wrench, CheckSquare, Trash2, TestTube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCli } from "@/hooks/use-cli";

interface QuickActionsProps {
  onClearHistory: () => void;
  isClearing: boolean;
}

const ACTIONS = [
  { id: "typecheck", label: "Type Check", command: "pnpm run typecheck", icon: CheckSquare },
  { id: "lint", label: "Run Lint", command: "pnpm run lint", icon: FlaskConical },
  { id: "build", label: "Build", command: "pnpm run build", icon: Wrench },
  { id: "test", label: "Run Tests", command: "pnpm run test", icon: TestTube },
];

export function QuickActions({ onClearHistory, isClearing }: QuickActionsProps) {
  const { mutate: runCommand, isPending: isRunning } = useCli();

  return (
    <div className="p-4 flex flex-col gap-4">
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#484f58]">
            Quick Actions
          </h2>
          {isRunning && (
            <span className="text-xs bg-blue-500/15 text-blue-400 px-2 py-0.5 rounded-full flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              Busy
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          {ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Button
                key={action.id}
                variant="secondary"
                className="w-full justify-start gap-2.5 h-9 text-[#8b949e] hover:text-[#e6edf3] bg-[#21262d]/50 hover:bg-[#21262d] border border-[#30363d]/60 hover:border-[#30363d] transition-all group text-xs"
                disabled={isRunning}
                onClick={() => runCommand(action.command)}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="flex-1 text-left">{action.label}</span>
                <Play className="w-3 h-3 opacity-0 group-hover:opacity-50 transition-opacity" />
              </Button>
            );
          })}
        </div>
      </div>

      <div className="pt-2 border-t border-[#21262d]">
        <Button
          variant="outline"
          className="w-full text-xs text-[#f85149] border-[#f85149]/20 hover:bg-[#f85149]/10 hover:text-[#f85149] hover:border-[#f85149]/40 h-9"
          onClick={onClearHistory}
          disabled={isClearing || isRunning}
        >
          <Trash2 className="w-3.5 h-3.5 mr-2" />
          Clear Chat History
        </Button>
        <p className="text-[10px] text-[#484f58] text-center mt-1.5">Memory is preserved</p>
      </div>
    </div>
  );
}
