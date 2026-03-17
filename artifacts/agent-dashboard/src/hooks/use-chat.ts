import {
  useGetSessionHistory,
  usePostSessionMessage,
  useClearSessionHistory,
  getGetSessionHistoryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useSseEvents } from "./use-events";

export function useChat() {
  const queryClient = useQueryClient();
  const connectionStatus = useSseEvents();

  const historyQuery = useGetSessionHistory({
    query: { refetchOnWindowFocus: false },
  });

  const sendMessageMutation = usePostSessionMessage({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSessionHistoryQueryKey() });
      },
    },
  });

  const clearHistoryMutation = useClearSessionHistory({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSessionHistoryQueryKey() });
      },
    },
  });

  return {
    messages: historyQuery.data?.messages ?? [],
    sessionId: historyQuery.data?.sessionId,
    totalMessages: historyQuery.data?.totalMessages,
    isLoading: historyQuery.isLoading,
    isError: historyQuery.isError,
    sendMessage: (content: string) =>
      sendMessageMutation.mutate({ data: { type: "user", content } }),
    isSending: sendMessageMutation.isPending,
    clearHistory: () => clearHistoryMutation.mutate(),
    isClearing: clearHistoryMutation.isPending,
    connectionStatus,
  };
}
