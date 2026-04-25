"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Smartphone } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/** Normalize to E.164; supports India 10-digit when no country code is given. */
function toE164(raw: string): string {
  const s = raw.replace(/[\s-]/g, "")
  if (s.startsWith("+")) return s
  if (/^\d{10}$/.test(s)) return `+91${s}`
  if (s.startsWith("91") && s.length === 12) return `+${s}`
  return s.startsWith("+") ? s : `+${s.replace(/^\+/, "")}`
}

const E164_MIN = 12

export function PhoneSignIn() {
  const router = useRouter()
  const [step, setStep] = useState<"phone" | "otp">("phone")
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    const e164 = toE164(phone)
    if (e164.length < E164_MIN) {
      setMessage("Enter a valid phone number in international format (e.g. +1 555 000 0000 or +91 9876543210).")
      return
    }
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      phone: e164,
    })
    setLoading(false)
    if (error) {
      setMessage(error.message)
      return
    }
    setStep("otp")
    setMessage("Check your phone for a verification code.")
  }

  const verify = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    const e164 = toE164(phone)
    const code = otp.trim()
    if (code.length < 6 || code.length > 10 || !/^\d+$/.test(code)) {
      setMessage("Enter the full verification code from your SMS.")
      return
    }
    setLoading(true)
    const supabase = createClient()
    const { data, error } = await supabase.auth.verifyOtp({
      phone: e164,
      token: code,
      type: "sms",
    })
    setLoading(false)
    if (error || !data.user) {
      setMessage(error?.message ?? "Verification failed. Try again or request a new code.")
      return
    }

    await supabase.from("users").upsert(
      {
        id: data.user.id,
        email: data.user.email ?? "",
        name:
          data.user.user_metadata?.full_name ??
          data.user.user_metadata?.name ??
          data.user.phone ??
          "User",
        avatar_url: data.user.user_metadata?.avatar_url ?? null,
        github_username: null,
        github_url: null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    )

    router.push("/dashboard")
    router.refresh()
  }

  return (
    <div className="rounded-2xl border border-border/50 bg-muted/20 p-5 shadow-inner dark:bg-muted/15">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-background shadow-sm ring-1 ring-border/50">
          <Smartphone className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h2 className="text-sm font-semibold tracking-tight">Phone (SMS)</h2>
          <p className="text-[11px] text-muted-foreground">One-time code — no password stored</p>
        </div>
      </div>

      {step === "phone" ? (
        <form onSubmit={sendOtp} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone number</Label>
            <Input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+1 555 000 0000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={loading}
              className="font-mono text-sm"
            />
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Enable Phone provider and an SMS gateway (e.g. Twilio) in your Supabase project settings.
            </p>
          </div>
          {message && (
            <p className="text-xs text-amber-700 dark:text-amber-400" role="status">
              {message}
            </p>
          )}
          <Button type="submit" variant="secondary" className="w-full font-semibold" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send verification code"}
          </Button>
        </form>
      ) : (
        <form onSubmit={verify} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="otp">Verification code</Label>
            <Input
              id="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="Enter 6-digit code"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 10))}
              disabled={loading}
              className="font-mono text-sm tracking-widest"
            />
          </div>
          {message && (
            <p className="text-xs text-muted-foreground" role="status">
              {message}
            </p>
          )}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-xs"
              onClick={() => {
                setStep("phone")
                setOtp("")
                setMessage(null)
              }}
            >
              Use a different number
            </Button>
            <Button type="submit" variant="secondary" className="flex-1 font-semibold" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify and sign in"}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
