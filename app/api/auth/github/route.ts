import { NextResponse } from "next/server"

/** @deprecated Use /api/auth/oauth?provider=github */
export async function GET(request: Request) {
  const { origin } = new URL(request.url)
  return NextResponse.redirect(`${origin}/api/auth/oauth?provider=github`)
}
