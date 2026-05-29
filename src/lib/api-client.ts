import type { ApiError } from "@/types/api"

/** Resolved from .env — set VITE_API_URL in your .env file */
const BASE_URL = import.meta.env.VITE_API_URL ?? ""

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

interface RequestOptions<TBody = unknown> {
  method?: HttpMethod
  body?: TBody
  headers?: HeadersInit
  signal?: AbortSignal
}

/**
 * Base HTTP client wrapping the native fetch API.
 * Always resolves to TData on success; throws ApiError on failure.
 * React Query catches the thrown error and exposes it as `error` in the hook.
 */
export async function apiClient<TData, TBody = unknown>(
  endpoint: string,
  options: RequestOptions<TBody> = {},
): Promise<TData> {
  const { method = "GET", body, headers, signal } = options

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    signal,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    // Only serialize body for non-GET requests
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    // Try to parse server error; fall back to a generic shape
    const error: ApiError = await response.json().catch(() => ({
      message: "An unexpected error occurred.",
      statusCode: response.status,
    }))
    throw error
  }

  // 204 No Content — return undefined without trying to parse JSON
  if (response.status === 204) {
    return undefined as unknown as TData
  }

  return response.json() as Promise<TData>
}

/** Convenience wrappers so call sites read like http verbs */
export const http = {
  get: <T>(url: string, opts?: Omit<RequestOptions, "method" | "body">) =>
    apiClient<T>(url, { ...opts, method: "GET" }),

  post: <T, B = unknown>(url: string, body: B, opts?: Omit<RequestOptions, "method" | "body">) =>
    apiClient<T, B>(url, { ...opts, method: "POST", body }),

  put: <T, B = unknown>(url: string, body: B, opts?: Omit<RequestOptions, "method" | "body">) =>
    apiClient<T, B>(url, { ...opts, method: "PUT", body }),

  patch: <T, B = unknown>(url: string, body: B, opts?: Omit<RequestOptions, "method" | "body">) =>
    apiClient<T, B>(url, { ...opts, method: "PATCH", body }),

  delete: <T>(url: string, opts?: Omit<RequestOptions, "method" | "body">) =>
    apiClient<T>(url, { ...opts, method: "DELETE" }),
}
