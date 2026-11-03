// Token storage for the DbExamAPI session, as in Eozs. Login answers a 30-minute
// access token and a 30-day refresh token. Both live in cookies, so a reload
// restores the session without signing in again.

const ACCESS_TOKEN_COOKIE = "dbexam.accessToken"
const REFRESH_TOKEN_COOKIE = "dbexam.refreshToken"

// Drop the access cookie slightly early so a token never expires mid-flight.
const ACCESS_TOKEN_EXPIRY_SKEW_SECONDS = 10
const DEFAULT_ACCESS_TOKEN_MAX_AGE_SECONDS = 30 * 60
const REFRESH_TOKEN_MAX_AGE_SECONDS = 30 * 24 * 60 * 60

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null
  const prefix = `${name}=`
  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(prefix))
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null
}

function writeCookie(name: string, value: string, maxAgeSeconds: number): void {
  if (typeof document === "undefined") return
  const secure = location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`
}

function deleteCookie(name: string): void {
  if (typeof document === "undefined") return
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`
}

function accessMaxAgeSeconds(expiresAt: string): number {
  const seconds =
    Math.floor((Date.parse(expiresAt) - Date.now()) / 1000) -
    ACCESS_TOKEN_EXPIRY_SKEW_SECONDS
  return Number.isFinite(seconds) && seconds > 0
    ? seconds
    : DEFAULT_ACCESS_TOKEN_MAX_AGE_SECONDS
}

export type SessionTokens = {
  accessToken: string
  refreshToken: string
  /** The access token's expiry from the API. Sets the cookie's Max-Age. */
  expiresAt: string
}

const endedListeners = new Set<() => void>()

export const sessionService = {
  readAccessToken(): string | null {
    return readCookie(ACCESS_TOKEN_COOKIE)
  },

  readRefreshToken(): string | null {
    return readCookie(REFRESH_TOKEN_COOKIE)
  },

  /** True while a live access token or a refresh token remains. */
  hasSession(): boolean {
    return Boolean(this.readAccessToken() || this.readRefreshToken())
  },

  write(tokens: SessionTokens): void {
    writeCookie(
      ACCESS_TOKEN_COOKIE,
      tokens.accessToken,
      accessMaxAgeSeconds(tokens.expiresAt),
    )
    writeCookie(REFRESH_TOKEN_COOKIE, tokens.refreshToken, REFRESH_TOKEN_MAX_AGE_SECONDS)
  },

  /** Removes both tokens. Listeners hear about it only if a session existed. */
  clear(): void {
    const hadSession = this.hasSession()
    deleteCookie(ACCESS_TOKEN_COOKIE)
    deleteCookie(REFRESH_TOKEN_COOKIE)
    if (hadSession) endedListeners.forEach((listener) => listener())
  },

  /** Called when the session ends: sign-out, or the API refused the refresh token. */
  onEnded(listener: () => void): () => void {
    endedListeners.add(listener)
    return () => {
      endedListeners.delete(listener)
    }
  },
}
