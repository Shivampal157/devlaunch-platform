import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

const ALLOWED = new Set(["github", "google"])

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const provider = searchParams.get("provider") ?? ""

  if (!ALLOWED.has(provider)) {
    return NextResponse.redirect(`${origin}/login?error=invalid_provider`)
  }

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: provider as "github" | "google",
    options: {
      // Must match Supabase Auth → URL Configuration (exact URL, no extra query).
      redirectTo: `${origin}/api/auth/callback`,
      ...(provider === "github" && {
        scopes: "read:user user:email",
      }),
    },
  })

  if (error || !data.url) {
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`)
  }

  return NextResponse.redirect(data.url)
}
