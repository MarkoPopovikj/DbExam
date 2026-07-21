import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { validateTokenForMiddleware } from "./lib/utils/jwt"


/**
 * Validates refresh token - ONLY trusts JWT internal exp claim, NOT client-controlled expires.
 */
function isTokenValid(token?: string): boolean {
  if (!token) return false

  return validateTokenForMiddleware(token)
}

/**
 * Validates access token - ONLY trusts JWT internal exp claim, NOT client-controlled expires
 */
function isAccessTokenValid(accessToken?: string): boolean {
  if (!accessToken) return false

  return validateTokenForMiddleware(accessToken)
}

function redirectToLogin(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/auth/login", request.url))

  const refreshToken = request.cookies.get("refresh_token")?.value
  const accessToken = request.cookies.get("access_token")?.value

  if (refreshToken || accessToken) {
    const secureCookieOptions = {
      maxAge: 0,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      httpOnly: true,
      path: "/",
    }

    response.cookies.set("refresh_token", "", secureCookieOptions)
    response.cookies.set("access_token", "", secureCookieOptions)
  }

  return response
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const refreshToken = request.cookies.get("refresh_token")?.value
  const accessToken = request.cookies.get("access_token")?.value

  const isAdminPath = pathname.startsWith("/admin")
  const isAuthPath = pathname.startsWith("/auth")

  const accessTokenValid = isAccessTokenValid(accessToken)
  const refreshTokenValid = isTokenValid(refreshToken)

  // Consider user authenticated if either token is still valid.
  // This keeps middleware behavior consistent across public/protected routes.
  const isAuthenticated = accessTokenValid || refreshTokenValid

  if (process.env.NODE_ENV === "production" && isAdminPath) {
    const hasAccessToken = !!accessToken
    const hasRefreshToken = !!refreshToken

    if (hasAccessToken && !accessTokenValid) {
      // Invalid access token - no logging needed
    }

    if (hasRefreshToken && !refreshTokenValid) {
      // Invalid refresh token - no logging needed
    }
  }

  if (isAdminPath) {
    if (!isAuthenticated) {
      return redirectToLogin(request)
    }
    return NextResponse.next()
  }

  if (isAuthPath) {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/admin/overview", request.url))
    }
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  // Skip root-level static files from `public/` (e.g. `/ohrid-coat-of-arms.png`); otherwise
  // unauthenticated requests get redirected to HTML login and `<Image src="/...">` breaks.
  matcher: [
    "/((?!api|_next|static|public|favicon.ico|images|[^/]+\\.(?:ico|png|jpg|jpeg|gif|webp|svg|avif|woff2?)).*)",
  ],
}
