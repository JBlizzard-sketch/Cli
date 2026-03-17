import React, { useState, useMemo } from "react";
import { Brain, Plus, Trash2, FileText, X, Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMemory, useGeminiMd } from "@/hooks/use-memory";
import { format, isToday, isYesterday } from "date-fns";

type Tab = "entries" | "gemini-md";

function formatEntryTime(ts: string): string {
  const d = new Date(ts);
  if (isNaN(d.getTime())) return "";
  if (isToday(d)) return format(d, "HH:mm");
  if (isYesterday(d)) return `Yesterday ${format(d, "HH:mm")}`;
  return format(d, "MMM d, HH:mm");
}

export function MemoryPanel() {
  const [tab, setTab] = useState<Tab>("entries");
  const [showAdd, setShowAdd] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [editingMd, setEditingMd] = useState(false);
  const [mdDraft, setMdDraft] = useState("");

  const { entries, totalEntries, isLoading, addEntry, deleteEntry, isAdding } = useMemory();
  const { content, exists, isUpdating, update } = useGeminiMd();

  // Group and sort entries by category, then by timestamp desc within each group
  const groupedEntries = useMemo(() => {
    const sorted = [...entries].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    const groups: Record<string, typeof entries> = {};
    for (const entry of sorted) {
      const cat = entry.category ?? "general";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(entry);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [entries]);

  const handleAdd = () => {
    if (!newKey.trim() || !newValue.trim()) return;
    addEntry(newKey.trim(), newValue.trim(), newCategory.trim() || undefined);
    setNewKey("");
    setNewValue("");
    setNewCategory("");
    setShowAdd(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleAdd();
    if (e.key === "Escape") setShowAdd(false);
  };

  const startEditMd = () => {
    setMdDraft(content);
    setEditingMd(true);
  };

  const saveMd = () => {
    update(mdDraft);
    setEditingMd(false);
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden border-t border-[#21262d]" style={{ minHeight: 0 }}>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#21262d] shrink-0">
        <Brain className="w-3.5 h-3.5 text-purple-400 shrink-0" />
        <span className="text-xs font-semibold text-[#8b949e] uppercase tracking-wider flex-1">
          Memory
        </span>
        <span className="text-[10px] font-mono text-[#484f58]">{totalEntries}</span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#21262d] shrink-0">
        {(["entries", "gemini-md"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-1.5 text-[10px] font-medium uppercase tracking-wider transition-colors ${
              tab === t
                ? "text-blue-400 border-b-2 border-blue-400 -mb-px"
                : "text-[#484f58] hover:text-[#8b949e]"
            }`}
          >
            {t === "entries" ? "Entries" : "GEMINI.md"}
          </button>
        ))}
      </div>

      {tab === "entries" && (
        <div className="flex-1 overflow-y-auto p-3 space-y-3" style={{ minHeight: 0 }}>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <div key={i} className="h-10 bg-[#21262d] rounded animate-pulse" />
              ))}
            </div>
          ) : groupedEntries.length === 0 && !showAdd ? (
            <div className="text-center py-4 text-[#484f58]">
              <Brain className="w-4 h-4 mx-auto mb-1.5 opacity-40" />
              <p className="text-[10px]">No memory entries yet</p>
            </div>
          ) : (
            groupedEntries.map(([category, catEntries]) => (
              <div key={category}>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[9px] uppercase tracking-widest text-purple-400/70 font-mono font-semibold">
                    {category}
                  </span>
                  <div className="flex-1 h-px bg-[#21262d]" />
                </div>
                <div className="space-y-1.5">
                  {catEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="bg-[#21262d]/50 border border-[#30363d]/30 rounded p-2 group"
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-medium text-[#c9d1d9] truncate leading-tight">
                            {entry.key}
                          </p>
                          <p className="text-[10px] text-[#8b949e] mt-0.5 line-clamp-2 leading-tight">
                            {entry.value}
                          </p>
                          {entry.timestamp && (
                            <div className="flex items-center gap-1 mt-1">
                              <Clock className="w-2.5 h-2.5 text-[#484f58]" />
                              <span className="text-[9px] text-[#484f58] font-mono">
                                {formatEntryTime(entry.timestamp)}
                              </span>
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => deleteEntry(entry.id)}
                          className="opacity-0 group-hover:opacity-100 text-[#484f58] hover:text-[#f85149] transition-all p-0.5 shrink-0 mt-0.5"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}

          {showAdd && (
            <div
              className="bg-[#21262d]/60 border border-blue-500/30 rounded p-2.5 space-y-2"
              onKeyDown={handleKeyDown}
            >
              <input
                autoFocus
                placeholder="Key (e.g., project_name)"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded px-2 py-1.5 text-[11px] text-[#c9d1d9] placeholder:text-[#484f58] focus:outline-none focus:border-blue-500/50"
              />
              <textarea
                placeholder="Value..."
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                rows={2}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded px-2 py-1.5 text-[11px] text-[#c9d1d9] placeholder:text-[#484f58] focus:outline-none focus:border-blue-500/50 resize-none"
              />
              <input
                placeholder="Category (optional)"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded px-2 py-1.5 text-[11px] text-[#c9d1d9] placeholder:text-[#484f58] focus:outline-none focus:border-blue-500/50"
              />
              <div className="flex gap-1.5">
                <Button
                  size="sm"
                  className="flex-1 h-7 text-[10px] bg-blue-600 hover:bg-blue-500"
                  onClick={handleAdd}
                  disabled={isAdding || !newKey.trim() || !newValue.trim()}
                >
                  <Check className="w-3 h-3 mr-1" />
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-[10px] px-2 text-[#8b949e]"
                  onClick={() => setShowAdd(false)}
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
              <p className="text-[9px] text-[#484f58] text-center">⌘↵ to save · Esc to cancel</p>
            </div>
          )}

          {!showAdd && (
            <Button
              size="sm"
              variant="ghost"
              className="w-full h-7 text-[10px] text-[#484f58] hover:text-[#8b949e] border border-dashed border-[#30363d]/60 hover:border-[#30363d]"
              onClick={() => setShowAdd(true)}
            >
              <Plus className="w-3 h-3 mr-1" />
              Add entry
            </Button>
          )}
        </div>
      )}

      {tab === "gemini-md" && (
        <div className="flex-1 overflow-hidden flex flex-col p-3 gap-2" style={{ minHeight: 0 }}>
          <div className="flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1.5 text-[10px] text-[#484f58]">
              <FileText className="w-3 h-3" />
              <span className="font-mono">GEMINI.md</span>
              {exists && <span className="text-green-400 text-[9px]">● saved</span>}
            </div>
            {editingMd ? (
              <div className="flex gap-1">
                <Button
                  size="sm"
                  className="h-6 text-[10px] px-2 bg-blue-600 hover:bg-blue-500"
                  onClick={saveMd}
                  disabled={isUpdating}
                >
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 text-[10px] px-2 text-[#8b949e]"
                  onClick={() => setEditingMd(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="ghost"
                className="h-6 text-[10px] px-2 text-[#484f58] hover:text-[#8b949e]"
                onClick={startEditMd}
              >
                Edit
              </Button>
            )}
          </div>

          {editingMd ? (
            <textarea
              value={mdDraft}
              onChange={(e) => setMdDraft(e.target.value)}
              className="flex-1 bg-[#0d1117] border border-blue-500/30 rounded p-2 text-[11px] font-mono text-[#c9d1d9] focus:outline-none resize-none"
              style={{ minHeight: 0 }}
            />
          ) : (
            <div className="flex-1 overflow-y-auto bg-[#0d1117] border border-[#21262d] rounded p-2" style={{ minHeight: 0 }}>
              <pre className="text-[10px] font-mono text-[#8b949e] whitespace-pre-wrap break-words leading-relaxed">
                {content || "Empty — Gemini CLI has not written any memory yet."}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
