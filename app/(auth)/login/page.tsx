import Link from "next/link"
import { Rocket, Code2, Briefcase, Trophy, ShieldCheck, Lock } from "lucide-react"
import { GithubIcon, GoogleIcon } from "@/components/shared/icons"
import { PhoneSignIn } from "@/components/auth/phone-sign-in"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sign In — DevLaunch",
  description:
    "Secure sign-in with GitHub, Google, or SMS. OAuth 2.0 and encrypted sessions.",
  robots: { index: false, follow: true },
}

const errorMessages: Record<string, string> = {
  oauth_failed: "We couldn’t start sign-in. Please try again.",
  no_code: "Sign-in was interrupted. Please try again.",
  exchange_failed: "We couldn’t complete your session. Please sign in again.",
  invalid_provider: "This sign-in method isn’t available.",
}

type Props = { searchParams: Promise<{ error?: string }> }

export default async function LoginPage({ searchParams }: Props) {
  const { error } = await searchParams
  const errMsg = error ? errorMessages[error] ?? "Something went wrong. Please try again." : null

  return (
    <div className="mx-auto w-full max-w-[420px]">
      <div className="relative rounded-2xl border border-border/60 bg-card/80 p-8 shadow-2xl shadow-black/10 backdrop-blur-sm dark:border-border/40 dark:bg-card/90 dark:shadow-black/40">
        <div
          className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-b from-primary/25 via-transparent to-transparent opacity-80"
          aria-hidden
        />
        <div className="relative">
          <div className="mb-2 flex justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              Secure auth
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              <Lock className="h-3.5 w-3.5" />
              Encrypted
            </span>
          </div>

          <div className="mb-8 flex flex-col items-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/80 shadow-lg shadow-primary/25 ring-2 ring-primary/20">
              <Rocket className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Welcome to DevLaunch</h1>
            <p className="mt-1.5 max-w-[280px] text-center text-sm leading-relaxed text-muted-foreground">
              Your hub for internships, hackathons, and open source — sign in to continue.
            </p>
          </div>

          <div className="mb-8 grid grid-cols-3 gap-2">
            {[
              { icon: Briefcase, label: "Internships" },
              { icon: Trophy, label: "Hackathons" },
              { icon: Code2, label: "OSS" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-border/40 bg-muted/30 py-3"
              >
                <item.icon className="h-5 w-5 text-primary" />
                <span className="text-[10px] font-medium text-muted-foreground">{item.label}</span>
              </div>
            ))}
          </div>

          <p className="mb-5 text-center text-sm leading-relaxed text-muted-foreground">
            Choose <span className="font-medium text-foreground">GitHub</span>,{" "}
            <span className="font-medium text-foreground">Google</span>, or{" "}
            <span className="font-medium text-foreground">SMS</span> — no passwords stored on our servers.
          </p>

          {errMsg && (
            <p
              className="mb-5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-center text-sm text-destructive"
              role="alert"
            >
              {errMsg}
            </p>
          )}

          <div className="mb-4 space-y-3">
            <a
              href="/api/auth/oauth?provider=github"
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-foreground px-6 py-3.5 text-sm font-semibold text-background shadow-md transition-all hover:bg-foreground/90 hover:shadow-lg"
            >
              <GithubIcon className="h-5 w-5" />
              Continue with GitHub
            </a>
            <a
              href="/api/auth/oauth?provider=google"
              className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-border/80 bg-background px-6 py-3.5 text-sm font-semibold text-foreground shadow-sm transition-all hover:border-border hover:bg-muted/40 hover:shadow-md"
            >
              <GoogleIcon className="h-5 w-5" />
              Continue with Google
            </a>
          </div>

          <div className="relative mb-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border/60" />
            </div>
            <div className="relative flex justify-center text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              <span className="bg-card px-3">or</span>
            </div>
          </div>

          <PhoneSignIn />

          <p className="mt-6 text-center text-[11px] leading-relaxed text-muted-foreground">
            Sessions use industry-standard OAuth 2.0 and HTTPS. Database access is enforced with Row Level
            Security.
          </p>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            By signing in, you agree to our{" "}
            <Link href="/terms" className="font-medium text-primary hover:underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-medium text-primary hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>

      <div className="mt-6 text-center">
        <Link
          href="/"
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          ← Back to home
        </Link>
      </div>
    </div>
  )
}
