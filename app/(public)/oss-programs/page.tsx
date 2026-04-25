import { createClient } from "@/lib/supabase/server"
import { OSSProgramCard } from "@/components/listings/oss-program-card"
import { AutoSyncListings } from "@/components/listings/auto-sync-listings"
import { officialOSSSeeds } from "@/lib/listings/real-seeds"
import { Code2, Clock, Star } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "GSoC 2025, LFX, Outreachy, Hacktoberfest — All Open Source Programs | DevLaunch",
  description:
    "Complete directory of open source internship programs. Google Summer of Code, LFX Mentorship, Outreachy, MLH Fellowship, Season of Docs and more.",
}

export default async function OSSProgramsPage() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("oss_programs")
    .select("*")
    .order("is_accepting", { ascending: false })

  const programs = error ? officialOSSSeeds : data ?? []
  const accepting = programs?.filter((p) => p.is_accepting) ?? []
  const closed = programs?.filter((p) => !p.is_accepting) ?? []

  // Find nearest accepting deadline
  const nearestDeadline = accepting
    .filter((p) => p.timeline_end)
    .sort((a, b) => new Date(a.timeline_end!).getTime() - new Date(b.timeline_end!).getTime())[0]

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <AutoSyncListings type="oss-programs" />
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-primary text-sm font-medium mb-2">
          <Code2 className="h-4 w-4" />
          Open Source Programs
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">
          Open Source Internship Programs
        </h1>
        <p className="text-muted-foreground max-w-2xl">
          Get paid to contribute to open source. GSoC, LFX, Outreachy, MLH Fellowship and 50+ 
          programs — all timelines, stipends, and tips in one place.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          Could not fetch verified OSS programs right now. Auto scanner will retry shortly.
        </div>
      )}

      {/* Deadline banner */}
      {nearestDeadline && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3">
          <Clock className="h-4 w-4 text-primary shrink-0" />
          <p className="text-sm">
            <span className="font-semibold text-primary">{nearestDeadline.name}</span>{" "}
            <span className="text-muted-foreground">
              applications {nearestDeadline.is_accepting ? "are open" : "close"} —{" "}
              {nearestDeadline.timeline_end
                ? new Date(nearestDeadline.timeline_end).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
                : "check website"}
            </span>
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
        {[
          { label: "Total Programs", value: String(programs?.length ?? 0) },
          { label: "Currently Accepting", value: String(accepting.length) },
          { label: "Avg Stipend", value: "$3,000+" },
          { label: "Difficulty Levels", value: "3" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border/50 bg-card px-4 py-3">
            <div className="text-lg font-bold">{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Currently accepting */}
      {accepting.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-5">
            <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
            <h2 className="font-bold text-lg">Currently Accepting Applications</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {accepting.map((p) => (
              <OSSProgramCard key={p.id} program={p} />
            ))}
          </div>
        </section>
      )}

      {/* All programs */}
      {closed.length > 0 && (
        <section>
          <h2 className="font-bold text-lg mb-5">All Programs</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {closed.map((p) => (
              <OSSProgramCard key={p.id} program={p} />
            ))}
          </div>
        </section>
      )}

      {(!programs || programs.length === 0) && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Star className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Programs directory coming soon</h3>
          <p className="text-sm text-muted-foreground">We&apos;re curating the best open source programs. Check back soon!</p>
        </div>
      )}

      {/* Tips CTA */}
      <div className="mt-12 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 p-8 text-center">
        <h3 className="text-xl font-bold mb-2">First time applying to OSS programs?</h3>
        <p className="text-muted-foreground mb-5 max-w-lg mx-auto">
          Read our complete guide on how to write winning proposals for GSoC, LFX and other programs.
        </p>
        <a
          href="/blog/how-to-get-selected-for-gsoc-2025"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Read the Guide →
        </a>
      </div>
    </div>
  )
}
