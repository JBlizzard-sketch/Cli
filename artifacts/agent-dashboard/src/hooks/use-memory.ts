import {
  useGetMemory,
  useAddMemoryEntry,
  useDeleteMemoryEntry,
  useGetGeminiMd,
  useUpdateGeminiMd,
  getGetMemoryQueryKey,
  getGetGeminiMdQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export function useMemory() {
  const queryClient = useQueryClient();

  const memoryQuery = useGetMemory({ query: { refetchOnWindowFocus: false } });

  const addEntry = useAddMemoryEntry({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMemoryQueryKey() });
      },
    },
  });

  const deleteEntry = useDeleteMemoryEntry({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMemoryQueryKey() });
      },
    },
  });

  return {
    entries: memoryQuery.data?.entries ?? [],
    totalEntries: memoryQuery.data?.totalEntries ?? 0,
    isLoading: memoryQuery.isLoading,
    addEntry: (key: string, value: string, category?: string) =>
      addEntry.mutate({ data: { key, value, category } }),
    deleteEntry: (id: string) => deleteEntry.mutate({ id }),
    isAdding: addEntry.isPending,
  };
}

export function useGeminiMd() {
  const queryClient = useQueryClient();

  const mdQuery = useGetGeminiMd({ query: { refetchOnWindowFocus: false } });

  const updateMd = useUpdateGeminiMd({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetGeminiMdQueryKey() });
      },
    },
  });

  return {
    content: mdQuery.data?.content ?? "",
    exists: mdQuery.data?.exists ?? false,
    isLoading: mdQuery.isLoading,
    update: (content: string) => updateMd.mutate({ data: { content } }),
    isUpdating: updateMd.isPending,
  };
}
