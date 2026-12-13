"use client";

import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";

interface ActionOptions<TData, TVars> {
  /** Toast shown on success; a function receives the result. */
  success?: string | ((data: TData, vars: TVars) => string);
  /** Queries to mark stale after success. Only active ones refetch. */
  invalidate?: QueryKey[];
  onSuccess?: (data: TData, vars: TVars) => void;
  /**
   * Updates the cache before the request goes out and returns a function that
   * undoes it. The undo runs if the request fails, so the screen never shows a
   * change the server refused.
   */
  optimistic?: (vars: TVars) => Promise<(() => void) | void> | (() => void) | void;
}

/** useMutation with the app's standard toasts and cache refresh. */
export function useAction<TData, TVars = void>(
  fn: (vars: TVars) => Promise<TData>,
  { success, invalidate = [], onSuccess, optimistic }: ActionOptions<TData, TVars> = {},
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onMutate: async (vars) => ({ undo: optimistic ? await optimistic(vars) : undefined }),
    onSuccess: async (data, vars) => {
      await Promise.all(invalidate.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
      const message = typeof success === "function" ? success(data, vars) : success;
      if (message) toast.success(message);
      onSuccess?.(data, vars);
    },
    onError: (error, _vars, context) => {
      context?.undo?.();
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    },
  });
}
