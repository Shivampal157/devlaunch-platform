import { createClient } from "@/lib/supabase/server"
import { HackathonCard } from "@/components/listings/hackathon-card"
import { AutoSyncListings } from "@/components/listings/auto-sync-listings"
import { officialHackathonSeeds } from "@/lib/listings/real-seeds"
import { Trophy, Zap, Clock } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Upcoming Hackathons 2025 | Register & Win — DevLaunch",
  description:
    "Find 500+ upcoming hackathons — online, offline, hybrid. Smart India Hackathon, Google Solution Challenge, MLH and more. Register and find teammates.",
}

export default async function HackathonsPage() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("hackathons")
    .select("*")
    .order("deadline", { ascending: true })

  const sourceHackathons = error ? officialHackathonSeeds : data ?? []
  const now = new Date()
  const active = sourceHackathons.filter((h) => !h.deadline || (new Date(h.deadline) >= now && h.is_active))
  const featured = active.filter((h) => h.is_featured)
  const upcoming = active.filter((h) => !h.is_featured)
  const past = sourceHackathons.filter((h) => h.deadline && new Date(h.deadline) < now)

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <AutoSyncListings type="hackathons" />
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-primary text-sm font-medium mb-2">
          <Trophy className="h-4 w-4" />
          Hackathon Board
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">Hackathons 2025</h1>
        <p className="text-muted-foreground">
          {active.length} active hackathons. Find your next challenge.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          Could not fetch verified hackathons right now. Auto scanner will retry shortly.
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { label: "Active Now", value: String(active.length) },
          { label: "Online Events", value: String(active.filter((h) => h.mode === "online").length) },
          { label: "With Prize Pool", value: String(active.filter((h) => h.prize_pool).length) },
          { label: "Past Events", value: String(past.length) + "+" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border/50 bg-card px-4 py-3">
            <div className="text-lg font-bold">{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Deadline alert for nearest hackathon */}
      {active.length > 0 && active[0].deadline && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3">
          <Clock className="h-4 w-4 text-amber-400 shrink-0" />
          <p className="text-sm text-amber-400">
            <span className="font-semibold">{active[0].name}</span> registration closes soon!{" "}
            <a href={active[0].register_url ?? "#"} target="_blank" rel="noopener noreferrer" className="underline">
              Register now →
            </a>
          </p>
        </div>
      )}

      {/* Featured Hackathons */}
      {featured.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="h-4 w-4 text-amber-400" />
            <h2 className="font-bold text-lg">Featured Hackathons</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {featured.map((h) => (
              <HackathonCard key={h.id} hackathon={h} />
            ))}
          </div>
        </section>
      )}

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <section className="mb-10">
          <h2 className="font-bold text-lg mb-4">Upcoming Hackathons</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {upcoming.map((h) => (
              <HackathonCard key={h.id} hackathon={h} />
            ))}
          </div>
        </section>
      )}

      {active.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Trophy className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No hackathons listed yet</h3>
          <p className="text-sm text-muted-foreground">Check back soon — new events are added regularly!</p>
        </div>
      )}

      {/* Past (collapsed) */}
      {past.length > 0 && (
        <section>
          <details className="group">
            <summary className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 select-none">
              <Clock className="h-4 w-4" />
              Past Hackathons ({past.length})
            </summary>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 opacity-60">
              {past.slice(0, 6).map((h) => (
                <HackathonCard key={h.id} hackathon={h} />
              ))}
            </div>
          </details>
        </section>
      )}
    </div>
  )
}
