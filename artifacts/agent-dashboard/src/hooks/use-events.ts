import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetSessionHistoryQueryKey, getGetMemoryQueryKey } from "@workspace/api-client-react";

export type ConnectionStatus = "connecting" | "connected" | "disconnected";

export function useSseEvents() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<ConnectionStatus>("connecting");

  useEffect(() => {
    const es = new EventSource("/api/events");

    es.onopen = () => {
      setStatus("connected");
    };

    es.onerror = () => {
      setStatus("disconnected");
    };

    es.onmessage = (e) => {
      try {
        const event = JSON.parse(e.data) as { type: string; data: unknown };

        if (event.type === "connected") {
          setStatus("connected");
          return;
        }

        if (event.type === "message") {
          const msg = event.data as { id: string; [key: string]: unknown };
          queryClient.setQueryData(
            getGetSessionHistoryQueryKey(),
            (oldData: { messages?: { id: string }[]; [key: string]: unknown } | undefined) => {
              if (!oldData) return { messages: [msg], sessionId: "", totalMessages: 1 };
              const exists = (oldData.messages ?? []).some((m) => m.id === msg.id);
              if (exists) return oldData;
              const newMessages = [...(oldData.messages ?? []), msg];
              return { ...oldData, messages: newMessages, totalMessages: newMessages.length };
            }
          );
        }

        if (event.type === "clear") {
          queryClient.invalidateQueries({ queryKey: getGetSessionHistoryQueryKey() });
        }

        if (event.type === "memory_update") {
          queryClient.invalidateQueries({ queryKey: getGetMemoryQueryKey() });
        }
      } catch (err) {
        console.error("[SSE] parse error:", err);
      }
    };

    return () => es.close();
  }, [queryClient]);

  return status;
}
