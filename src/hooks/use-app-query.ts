import {
  useQuery,
  type QueryKey,
  type UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query"

import type { ApiError } from "@/types/api"

// ─── Low-level primitive ───────────────────────────────────────────────────────

/**
 * Typed wrapper around useQuery.
 * Use this when you need a one-off query without a reusable hook.
 *
 * @example
 * const { data } = useAppQuery(['user', id], () => http.get(`/users/${id}`))
 */
export function useAppQuery<TData>(
  queryKey: QueryKey,
  fetcher: () => Promise<TData>,
  options?: Omit<UseQueryOptions<TData, ApiError>, "queryKey" | "queryFn">,
): UseQueryResult<TData, ApiError> {
  return useQuery<TData, ApiError>({
    queryKey,
    queryFn: fetcher,
    ...options,
  })
}

// ─── Factory ───────────────────────────────────────────────────────────────────

/**
 * Creates a fully-typed, reusable query hook for a specific domain.
 *
 * Benefits over raw useQuery:
 * - queryKey is always consistent (no typo risk across files)
 * - TData and TParams are inferred at definition time
 * - The returned hook can be imported and used anywhere
 *
 * @param baseKey  - Stable root key (e.g. ['posts'])
 * @param fetcher  - Async function that receives params and returns TData
 *
 * @example
 * // Define once in the feature's api file:
 * export const usePostsQuery = createQueryHook(
 *   ['posts'],
 *   (params: { page: number }) => http.get<Post[]>(`/posts?page=${params.page}`)
 * )
 *
 * // Use anywhere:
 * const { data, isPending } = usePostsQuery({ page: 1 })
 */
export function createQueryHook<TData, TParams = void>(
  baseKey: QueryKey,
  fetcher: (params: TParams) => Promise<TData>,
) {
  return function useFeatureQuery(
    params: TParams,
    options?: Omit<UseQueryOptions<TData, ApiError>, "queryKey" | "queryFn">,
  ): UseQueryResult<TData, ApiError> {
    // Append params to the key so React Query caches each unique param set separately
    const queryKey: QueryKey =
      params !== undefined && params !== null
        ? [...(baseKey as unknown[]), params]
        : baseKey

    return useQuery<TData, ApiError>({
      queryKey,
      queryFn: () => fetcher(params),
      ...options,
    })
  }
}
