// Shapes shared by every DbExamAPI resource. See docs/frontend-api-guide.md.

/** A 21-character NanoId, e.g. `PYIjlnGpa-gZvXjmjkDk9`. */
export type Id = string
/** An ISO-8601 instant in UTC, e.g. `2026-06-01T08:00:00Z`. */
export type Instant = string

/** The body of every error response. `message` is written for people. */
export interface ErrorResponse {
  status: number
  error: string
  message: string
  timestamp: Instant
  path: string
  requestId: string
}
