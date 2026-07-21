interface JWTPayload {
  sub?: string
  role?: string
  exp?: number
  iat?: number
  [key: string]: any
}

// Cache for decoded JWT payloads to avoid repeated decoding
const jwtPayloadCache = new Map<
  string,
  { payload: JWTPayload; timestamp: number }
>()
const JWT_CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

// Pre-compiled regex for base64 URL decoding
const base64UrlRegex = /[-_]/g

/**
 * Fast JWT format validation with minimal overhead
 * Note: This does NOT verify the signature - that requires the secret key
 */
export function isValidJWTFormat(token: string): boolean {
  if (!token || typeof token !== "string" || token.length < 20) {
    return false
  }

  // Fast check: JWT should have exactly 2 dots
  const dotCount = (token.match(/\./g) || []).length
  if (dotCount !== 2) {
    return false
  }

  const parts = token.split(".")
  if (parts.length !== 3) {
    return false
  }

  const [header, payload, signature] = parts

  // Quick length checks
  if (header.length < 10 || payload.length < 10 || signature.length < 10) {
    return false
  }

  // Fast base64 character check (only valid base64url characters)
  if (!/^[A-Za-z0-9_-]+$/.test(header) || !/^[A-Za-z0-9_-]+$/.test(payload)) {
    return false
  }

  return true
}

/**
 * Optimized JWT decoding with caching
 */
export function decodeJWT(token: string): JWTPayload | null {
  if (!isValidJWTFormat(token)) {
    return null
  }

  // Check cache first
  const cached = jwtPayloadCache.get(token)
  if (cached && Date.now() - cached.timestamp < JWT_CACHE_DURATION) {
    return cached.payload
  }

  try {
    const parts = token.split(".")
    const payload = parts[1]

    // Optimized base64 URL decoding
    const decoded = atob(
      payload.replace(base64UrlRegex, (match) => (match === "-" ? "+" : "/")),
    )
    const parsed = JSON.parse(decoded)

    // Cache the result
    jwtPayloadCache.set(token, { payload: parsed, timestamp: Date.now() })

    // Clean up old cache entries periodically
    if (jwtPayloadCache.size > 100) {
      const now = Date.now()
      jwtPayloadCache.forEach((value, key) => {
        if (now - value.timestamp > JWT_CACHE_DURATION) {
          jwtPayloadCache.delete(key)
        }
      })
    }

    return parsed
  } catch (error) {
    return null
  }
}

/**
 * Fast role extraction with caching
 */
export function getRoleFromJWT(token: string): string | null {
  const payload = decodeJWT(token)
  return payload?.role || null
}

/**
 * Optimized role validation with Set lookup
 */
export function validateRoleFromJWT(token: string): string | null {
  if (!isValidJWTFormat(token)) {
    return null
  }

  const payload = decodeJWT(token)
  if (!payload?.role || typeof payload.role !== "string") {
    return null
  }

  // Check expiration
  if (isJWTExpired(token)) {
    return null
  }

  return payload.role
}

/**
 * Fast user ID extraction with caching
 */
export function getUserIdFromJWT(token: string): string | null {
  const payload = decodeJWT(token)
  return payload?.sub || null
}

/**
 * Optimized expiration check with caching
 */
export function isJWTExpired(token: string): boolean {
  const payload = decodeJWT(token)
  if (!payload?.exp) {
    return true
  }

  // Use cached timestamp for better performance
  const now = Math.floor(Date.now() / 1000)
  return payload.exp < now
}

/**
 * Optimized token validation for middleware with caching
 */
export function validateTokenForMiddleware(tokenString: string): boolean {
  if (!tokenString || typeof tokenString !== "string") {
    return false
  }

  try {
    // Fast JSON parse with error handling
    let tokenObj: any
    try {
      tokenObj = JSON.parse(tokenString)
    } catch {
      return false
    }

    // Quick structure validation
    if (!tokenObj?.token || typeof tokenObj.token !== "string") {
      return false
    }

    // Fast JWT format validation
    if (!isValidJWTFormat(tokenObj.token)) {
      return false
    }

    // Check expiration (uses cached payload) - ONLY trust JWT internal exp claim
    if (isJWTExpired(tokenObj.token)) {
      return false
    }

    // SECURITY: Do NOT trust client-controlled expires field
    // Only rely on JWT's internal exp claim for security

    return true
  } catch (error) {
    return false
  }
}
