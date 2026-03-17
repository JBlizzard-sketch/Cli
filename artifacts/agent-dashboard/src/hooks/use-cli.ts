import { useMutation } from "@tanstack/react-query";
import { executeCliCommand } from "@workspace/api-client-react";

export function useCli() {
  return useMutation({
    mutationFn: async (command: string) => {
      return executeCliCommand({ command });
    }
  });
}
