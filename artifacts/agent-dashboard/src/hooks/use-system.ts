import { useGetSystemStats } from "@workspace/api-client-react";

export function useSystem() {
  return useGetSystemStats({
    query: {
      refetchInterval: 10000, // Poll every 10 seconds
      retry: 2,
    }
  });
}
