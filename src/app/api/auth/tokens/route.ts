import { NextRequest, NextResponse } from "next/server"


export async function POST(request: NextRequest) {
  try {
    const { access, refresh } = await request.json()

    if (!access || !refresh) {
      return NextResponse.json({ error: "Missing tokens" }, { status: 400 })
    }

    const response = NextResponse.json({ success: true })

    const cookieOptions = {
      expires: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax" as const,
      path: "/",
      maxAge: 10 * 24 * 60 * 60,
    }

    response.cookies.set("access_token", JSON.stringify(access), cookieOptions)
    response.cookies.set(
      "refresh_token",
      JSON.stringify(refresh),
      cookieOptions,
    )

    return response
  } catch (error) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get("access_token")?.value
    const refreshToken = request.cookies.get("refresh_token")?.value

    return NextResponse.json({
      access: accessToken ? JSON.parse(accessToken) : null,
      refresh: refreshToken ? JSON.parse(refreshToken) : null,
    })
  } catch (error) {
    return NextResponse.json({ error: "Invalid tokens" }, { status: 400 })
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true })

  const cookieOptions = {
    expires: new Date(0),
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
  }

  response.cookies.set("access_token", "", cookieOptions)
  response.cookies.set("refresh_token", "", cookieOptions)

  return response
}
