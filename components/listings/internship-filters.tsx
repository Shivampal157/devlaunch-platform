"use client"

import { useState, useCallback } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { Search, X, SlidersHorizontal, ChevronDown } from "lucide-react"

const roles = ["All", "Frontend", "Backend", "Full Stack", "ML/AI", "DevOps", "Mobile", "Data Science", "Android", "iOS"]
const stipendRanges = [
  { label: "Any Stipend", min: 0, max: 0 },
  { label: "₹5,000+", min: 5000, max: 0 },
  { label: "₹10,000+", min: 10000, max: 0 },
  { label: "₹20,000+", min: 20000, max: 0 },
  { label: "₹40,000+", min: 40000, max: 0 },
]
const durations = ["Any", "1 Month", "2 Months", "3 Months", "6 Months"]
const popularTags = ["React", "Python", "Node.js", "ML", "Java", "TypeScript", "Next.js", "Go", "AWS", "Kubernetes"]

export function InternshipFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value && value !== "All" && value !== "Any" && value !== "0") {
        params.set(key, value)
      } else {
        params.delete(key)
      }
      params.delete("page")
      router.push(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [router, pathname, searchParams]
  )

  const toggleTag = useCallback(
    (tag: string) => {
      const params = new URLSearchParams(searchParams.toString())
      const currentTags = params.get("tags")?.split(",").filter(Boolean) ?? []
      const newTags = currentTags.includes(tag)
        ? currentTags.filter((t) => t !== tag)
        : [...currentTags, tag]
      if (newTags.length > 0) {
        params.set("tags", newTags.join(","))
      } else {
        params.delete("tags")
      }
      router.push(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [router, pathname, searchParams]
  )

  const clearAll = () => {
    router.push(pathname, { scroll: false })
  }

  const hasFilters =
    searchParams.get("q") ||
    searchParams.get("role") ||
    searchParams.get("location") ||
    searchParams.get("stipend") ||
    searchParams.get("duration") ||
    searchParams.get("tags") ||
    searchParams.get("remote")

  return (
    <div className="space-y-4">
      {/* Search + Filter toggle row */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by role, company, location..."
            defaultValue={searchParams.get("q") ?? ""}
            onChange={(e) => updateParam("q", e.target.value)}
            className="w-full rounded-xl border border-border/50 bg-card pl-9 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
            showFilters || hasFilters
              ? "border-primary/50 bg-primary/10 text-primary"
              : "border-border/50 bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {hasFilters && (
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
              !
            </span>
          )}
        </button>
        {hasFilters && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1.5 rounded-xl border border-border/50 bg-card px-3 py-2.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Advanced Filters (collapsible) */}
      {showFilters && (
        <div className="rounded-xl border border-border/50 bg-card p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Role */}
            <FilterSelect
              label="Role"
              value={searchParams.get("role") ?? "All"}
              options={roles}
              onChange={(v) => updateParam("role", v)}
            />

            {/* Stipend */}
            <FilterSelect
              label="Min Stipend"
              value={searchParams.get("stipend") ?? "0"}
              options={stipendRanges.map((r) => ({ label: r.label, value: String(r.min) }))}
              onChange={(v) => updateParam("stipend", v)}
            />

            {/* Duration */}
            <FilterSelect
              label="Duration"
              value={searchParams.get("duration") ?? "Any"}
              options={durations}
              onChange={(v) => updateParam("duration", v)}
            />

            {/* Remote */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted-foreground">Work Type</label>
              <div className="flex gap-2">
                <button
                  onClick={() => updateParam("remote", searchParams.get("remote") === "true" ? "" : "true")}
                  className={`flex-1 rounded-lg border py-2 text-xs font-medium transition-colors ${
                    searchParams.get("remote") === "true"
                      ? "border-primary/50 bg-primary/10 text-primary"
                      : "border-border/50 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Remote Only
                </button>
              </div>
            </div>
          </div>

          {/* Tech Tags */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Tech Stack</p>
            <div className="flex flex-wrap gap-1.5">
              {popularTags.map((tag) => {
                const currentTags = searchParams.get("tags")?.split(",") ?? []
                const active = currentTags.includes(tag)
                return (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-primary/50 bg-primary/10 text-primary"
                        : "border-border/50 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tag}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: string[] | { label: string; value: string }[]
  onChange: (v: string) => void
}) {
  const normalizedOptions = options.map((o) =>
    typeof o === "string" ? { label: o, value: o } : o
  )

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-lg border border-border/50 bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
        >
          {normalizedOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
      </div>
    </div>
  )
}
