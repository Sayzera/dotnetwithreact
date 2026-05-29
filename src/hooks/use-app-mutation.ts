import {
  useMutation,
  useQueryClient,
  type QueryKey,
  type UseMutationOptions,
  type UseMutationResult,
} from "@tanstack/react-query"

import type { ApiError } from "@/types/api"

// ─── Low-level primitive ───────────────────────────────────────────────────────

/**
 * Typed wrapper around useMutation.
 * Use for one-off mutations that don't need a reusable hook.
 *
 * @example
 * const { mutate } = useAppMutation((id: string) => http.delete(`/posts/${id}`))
 */
export function useAppMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: Omit<UseMutationOptions<TData, ApiError, TVariables>, "mutationFn">,
): UseMutationResult<TData, ApiError, TVariables> {
  return useMutation<TData, ApiError, TVariables>({
    mutationFn,
    ...options,
  })
}

// ─── Factory ───────────────────────────────────────────────────────────────────

interface CreateMutationHookConfig<TData, TVariables> {
  /**
   * Query keys to invalidate (refetch) after a successful mutation.
   * This keeps the cache in sync without manual cache writes.
   */
  invalidates?: QueryKey[]
  /** Default options baked into the factory — can be overridden per call site */
  defaultOptions?: Omit<
    UseMutationOptions<TData, ApiError, TVariables>,
    "mutationFn"
  >
}

/**
 * Creates a fully-typed, reusable mutation hook for a specific domain.
 *
 * Benefits over raw useMutation:
 * - mutationFn is encapsulated — call sites never touch raw HTTP
 * - Automatic cache invalidation on success
 * - onSuccess callbacks from factory AND call site both fire (merged, not replaced)
 *
 * @example
 * // Define once in the feature's api file:
 * export const useCreatePostMutation = createMutationHook(
 *   (body: CreatePostDto) => http.post<Post>('/posts', body),
 *   { invalidates: [['posts']] }
 * )
 *
 * // Use anywhere:
 * const { mutate, isPending } = useCreatePostMutation({
 *   onSuccess: () => toast.success('Post created!')
 * })
 * mutate({ title: 'Hello' })
 */
export function createMutationHook<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  config: CreateMutationHookConfig<TData, TVariables> = {},
) {
  return function useFeatureMutation(
    options?: Omit<UseMutationOptions<TData, ApiError, TVariables>, "mutationFn">,
  ): UseMutationResult<TData, ApiError, TVariables> {
    const client = useQueryClient()

    return useMutation<TData, ApiError, TVariables>({
      mutationFn,
      ...config.defaultOptions,
      ...options,
      onSuccess: (data, variables, context, mutation) => {
        // Invalidate all registered query keys to keep cache fresh
        config.invalidates?.forEach((key) =>
          client.invalidateQueries({ queryKey: key }),
        )
        // Fire both factory-level and call-site-level onSuccess (neither overrides the other)
        config.defaultOptions?.onSuccess?.(data, variables, context, mutation)
        options?.onSuccess?.(data, variables, context, mutation)
      },
      onError: (error, variables, context, mutation) => {
        config.defaultOptions?.onError?.(error, variables, context, mutation)
        options?.onError?.(error, variables, context, mutation)
      },
    })
  }
}
