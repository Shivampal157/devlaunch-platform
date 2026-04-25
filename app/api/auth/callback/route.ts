import { createClient } from "@/lib/supabase/server"
import { safeRedirectPath } from "@/lib/security/safe-redirect"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = safeRedirectPath(searchParams.get("next"), "/dashboard")

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=no_code`)
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.exchangeCodeForSession(code)

  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/login?error=exchange_failed`)
  }

  const user = data.user
  const meta = user.user_metadata ?? {}
  const provider = (user.app_metadata as { provider?: string }).provider
  const isGithub = provider === "github"
  const ghLogin = (meta.user_name ?? meta.preferred_username) as string | undefined

  const name =
    (meta.full_name as string | undefined) ??
    (meta.name as string | undefined) ??
    (typeof user.email === "string" ? user.email.split("@")[0] : null)

  const avatarUrl =
    (meta.avatar_url as string | undefined) ?? (meta.picture as string | undefined) ?? null

  const { error: upsertError } = await supabase.from("users").upsert(
    {
      id: user.id,
      email: user.email ?? "",
      name: name ?? null,
      avatar_url: avatarUrl,
      github_username: isGithub && ghLogin ? ghLogin : null,
      github_url:
        isGithub && ghLogin ? `https://github.com/${ghLogin}` : null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id", ignoreDuplicates: false }
  )

  if (upsertError) {
    console.error("Error upserting user:", upsertError)
  }

  return NextResponse.redirect(`${origin}${next}`)
}
