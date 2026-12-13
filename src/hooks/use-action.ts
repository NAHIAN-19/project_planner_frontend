"use client";

import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";

interface ActionOptions<TData, TVars> {
  /** Toast shown on success; a function receives the result. */
  success?: string | ((data: TData, vars: TVars) => string);
  /** Queries to mark stale after success. Only active ones refetch. */
  invalidate?: QueryKey[];
  onSuccess?: (data: TData, vars: TVars) => void;
}

/** useMutation with the app's standard toasts and cache refresh. */
export function useAction<TData, TVars = void>(
  fn: (vars: TVars) => Promise<TData>,
  { success, invalidate = [], onSuccess }: ActionOptions<TData, TVars> = {},
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async (data, vars) => {
      await Promise.all(invalidate.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
      if (success) toast.success(typeof success === "function" ? success(data, vars) : success);
      onSuccess?.(data, vars);
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Something went wrong."),
  });
}
