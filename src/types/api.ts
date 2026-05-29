/** Standard envelope for every API response */
export interface ApiResponse<T> {
  data: T
  message: string
  success: boolean
}

/** Paginated list — use when the endpoint returns a page of items */
export interface PaginatedResponse<T> {
  items: T[]
  totalCount: number
  pageNumber: number
  pageSize: number
}

/**
 * Server-side error shape.
 * Thrown by apiClient so React Query catches a typed error instead of `unknown`.
 */
export interface ApiError {
  message: string
  statusCode: number
  /** Field-level validation errors: { "email": ["Email is required"] } */
  errors?: Record<string, string[]>
}
