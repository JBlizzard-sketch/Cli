import React, { useState, KeyboardEvent, useRef, useEffect } from "react";
import { Send, TerminalSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const trimmed = input.trim();
    if (trimmed && !disabled) {
      onSend(trimmed);
      setInput("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const adjustHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  };

  useEffect(() => {
    adjustHeight();
  }, [input]);

  return (
    <div className="p-4 bg-background/80 backdrop-blur-xl border-t border-border flex justify-center">
      <div className="relative flex items-end w-full max-w-4xl gap-2 bg-card border border-border rounded-xl shadow-lg p-2 focus-within:ring-2 focus-within:ring-primary/50 transition-all duration-200">
        <div className="flex items-center justify-center p-2 text-muted-foreground">
          <TerminalSquare className="w-5 h-5" />
        </div>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Send a command or ask a question..."
          className="flex-1 max-h-[200px] min-h-[44px] py-3 bg-transparent border-none resize-none focus:outline-none focus:ring-0 text-sm text-foreground placeholder:text-muted-foreground"
          disabled={disabled}
          rows={1}
        />
        <Button 
          size="icon" 
          variant={input.trim() ? "success" : "secondary"}
          className="mb-1 rounded-lg shrink-0 transition-all"
          onClick={handleSend}
          disabled={disabled || !input.trim()}
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
