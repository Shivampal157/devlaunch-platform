/**
 * Prevents open redirects: only same-origin relative paths are allowed after OAuth.
 */
export function safeRedirectPath(raw: string | null, fallback = "/dashboard"): string {
  if (raw == null || typeof raw !== "string") return fallback
  const s = raw.trim()
  if (s.length === 0) return fallback
  if (!s.startsWith("/")) return fallback
  if (s.startsWith("//")) return fallback
  if (s.includes("\\") || s.includes("://")) return fallback
  if (s.includes("..")) return fallback
  return s
}
