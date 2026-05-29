import { QueryClient } from "@tanstack/react-query"

import type { ApiError } from "@/types/api"

/**
 * Determines whether a failed query should be retried.
 * 4xx errors are client mistakes — retrying won't help.
 * 5xx errors are server-side and may recover on retry.
 */
function shouldRetry(failureCount: number, error: unknown): boolean {
  const apiError = error as ApiError
  if (apiError?.statusCode && apiError.statusCode < 500) return false
  return failureCount < 2
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is considered fresh for 5 minutes — avoids redundant network calls
      staleTime: 1000 * 60 * 5,
      // Keep unused data in cache for 10 minutes before garbage collecting
      gcTime: 1000 * 60 * 10,
      retry: shouldRetry,
      refetchOnWindowFocus: false,
    },
    mutations: {
      // Mutations are one-time actions; retrying could cause duplicate writes
      retry: false,
    },
  },
})
