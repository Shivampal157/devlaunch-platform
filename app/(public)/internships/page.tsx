import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { InternshipFilters } from "@/components/listings/internship-filters"
import { InternshipCard } from "@/components/listings/internship-card"
import { AutoSyncListings } from "@/components/listings/auto-sync-listings"
import { officialInternshipSeeds } from "@/lib/listings/real-seeds"
import { Briefcase, TrendingUp } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Developer Internships 2025 | Find Best Tech Internships — DevLaunch",
  description:
    "Discover 10,000+ developer internships at Google, Microsoft, Razorpay, Swiggy and 500+ top companies. Filter by role, location, stipend. Apply directly.",
  keywords: ["developer internships", "software engineering internships", "tech internships India 2025", "frontend internship", "backend internship"],
}

interface PageProps {
  searchParams: Promise<{
    q?: string
    role?: string
    location?: string
    stipend?: string
    duration?: string
    tags?: string
    remote?: string
    page?: string
  }>
}

export default async function InternshipsPage({ searchParams }: PageProps) {
  const params = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from("internships")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(30)

  // Apply filters
  if (params.q) {
    query = query.or(`role.ilike.%${params.q}%,company.ilike.%${params.q}%,location.ilike.%${params.q}%`)
  }
  if (params.role && params.role !== "All") {
    query = query.ilike("role", `%${params.role}%`)
  }
  if (params.remote === "true") {
    query = query.eq("is_remote", true)
  }
  if (params.stipend && parseInt(params.stipend) > 0) {
    query = query.gte("stipend_min", parseInt(params.stipend))
  }
  if (params.tags) {
    const tags = params.tags.split(",").filter(Boolean)
    if (tags.length > 0) {
      query = query.overlaps("tags", tags)
    }
  }

  const { data, error } = await query
  const listings = error ? officialInternshipSeeds : data ?? []

  const totalCount = listings?.length ?? 0

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <AutoSyncListings type="internships" />
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-primary text-sm font-medium mb-2">
          <Briefcase className="h-4 w-4" />
          Internship Board
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">
          Developer Internships 2025
        </h1>
        <p className="text-muted-foreground">
          {totalCount > 0
            ? `Showing ${totalCount} internships. Apply directly — no middlemen.`
            : "Discover internships at top tech companies across India."}
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { label: "Active Listings", value: "10,000+" },
          { label: "Remote Available", value: "40%" },
          { label: "Avg Stipend", value: "₹25,000" },
          { label: "New Today", value: "120+" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border/50 bg-card px-4 py-3">
            <div className="text-lg font-bold">{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <Suspense fallback={<div className="h-12 rounded-xl bg-muted/50 animate-pulse mb-6" />}>
        <div className="mb-6">
          <InternshipFilters />
        </div>
      </Suspense>

      {/* Results */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          Could not fetch verified internships right now. Auto scanner will retry shortly.
        </div>
      )}

      {listings && listings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {listings.map((internship) => (
            <InternshipCard key={internship.id} internship={internship} />
          ))}
        </div>
      ) : (
        <EmptyState />
      )}

      {/* Load more hint */}
      {listings && listings.length >= 30 && (
        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            Showing first 30 results. Use filters to narrow down.
          </p>
        </div>
      )}

      {/* CTA for contributors */}
      <div className="mt-12 rounded-2xl border border-border/50 bg-card p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-semibold">Know of an internship?</p>
            <p className="text-sm text-muted-foreground">Help the community by submitting it.</p>
          </div>
        </div>
        <a
          href="mailto:hello@devlaunch.io"
          className="shrink-0 rounded-xl border border-primary/50 px-5 py-2.5 text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
        >
          Submit a Listing →
        </a>
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/50 mb-4">
        <Briefcase className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">No internships found</h3>
      <p className="text-sm text-muted-foreground max-w-sm">
        Try adjusting your filters or search terms. New listings are added daily!
      </p>
    </div>
  )
}
