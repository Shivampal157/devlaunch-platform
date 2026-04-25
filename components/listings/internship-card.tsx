"use client"

import Link from "next/link"
import { Bookmark, BookmarkCheck, ExternalLink, MapPin, Clock, BadgeCheck, Wifi } from "lucide-react"
import type { Internship } from "@/types/database"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface InternshipCardProps {
  internship: Internship
  savedIds?: string[]
}

function formatNumberIN(value: number): string {
  const str = Math.trunc(value).toString()
  const lastThree = str.slice(-3)
  const rest = str.slice(0, -3)
  if (!rest) return lastThree
  return `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${lastThree}`
}

function getDaysLeft(deadline: string | null): { text: string; urgent: boolean } {
  if (!deadline) return { text: "No deadline", urgent: false }
  const days = Math.ceil(
    (new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  )
  if (days < 0) return { text: "Closed", urgent: true }
  if (days === 0) return { text: "Closes today", urgent: true }
  if (days <= 7) return { text: `${days}d left`, urgent: true }
  return { text: `${days}d left`, urgent: false }
}

const tagColors: Record<string, string> = {
  React: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  Python: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "Node.js": "bg-green-500/10 text-green-400 border-green-500/20",
  ML: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  Java: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  TypeScript: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "Next.js": "bg-foreground/10 text-foreground/80 border-foreground/10",
  Go: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  Rust: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  DevOps: "bg-green-500/10 text-green-400 border-green-500/20",
  Kubernetes: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  AWS: "bg-amber-500/10 text-amber-400 border-amber-500/20",
}

const getTagColor = (tag: string) =>
  tagColors[tag] ?? "bg-muted/50 text-muted-foreground border-border/50"

export function InternshipCard({ internship, savedIds = [] }: InternshipCardProps) {
  const [saved, setSaved] = useState(savedIds.includes(internship.id))
  const [saving, setSaving] = useState(false)
  const deadline = getDaysLeft(internship.deadline)

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        toast.error("Sign in to save internships")
        return
      }
      if (saved) {
        await supabase.from("saved_items").delete()
          .eq("user_id", user.id).eq("item_id", internship.id).eq("item_type", "internship")
        setSaved(false)
        toast.success("Removed from saved")
      } else {
        await supabase.from("saved_items").insert({
          user_id: user.id, item_id: internship.id, item_type: "internship"
        })
        setSaved(true)
        toast.success("Saved to bookmarks ✓")
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="group rounded-2xl border border-border/50 bg-card p-5 card-hover transition-all">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          {/* Company logo */}
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border/50 bg-muted/50 text-lg font-bold">
            {internship.company_logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={internship.company_logo} alt={internship.company} className="h-8 w-8 object-contain" />
            ) : (
              internship.company[0]
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">{internship.company}</span>
              {internship.is_verified && (
                <BadgeCheck className="h-3.5 w-3.5 text-primary" />
              )}
            </div>
            <h3 className="font-semibold text-sm leading-tight mt-0.5">{internship.role}</h3>
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="shrink-0 flex h-8 w-8 items-center justify-center rounded-lg border border-border/50 text-muted-foreground hover:text-primary hover:border-primary/50 transition-all"
          aria-label="Save internship"
        >
          {saved ? (
            <BookmarkCheck className="h-4 w-4 text-primary" />
          ) : (
            <Bookmark className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Meta info */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-3">
        {internship.location && (
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {internship.location}
          </span>
        )}
        {internship.is_remote && (
          <span className="flex items-center gap-1 text-green-400">
            <Wifi className="h-3 w-3" />
            Remote
          </span>
        )}
        {internship.duration && (
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {internship.duration}
          </span>
        )}
      </div>

      {/* Stipend */}
      {(internship.stipend_min || internship.stipend_max) && (
        <div className="text-sm font-semibold mb-3">
          {internship.stipend_min && internship.stipend_max ? (
            <span className="text-green-400">
              ₹{formatNumberIN(internship.stipend_min)} – ₹{formatNumberIN(internship.stipend_max)}
              <span className="text-xs text-muted-foreground font-normal"> /month</span>
            </span>
          ) : (
            <span className="text-green-400">
              ₹{formatNumberIN(internship.stipend_min ?? internship.stipend_max!)}/month
            </span>
          )}
        </div>
      )}

      {/* Tags */}
      {internship.tags && internship.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {internship.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className={`text-[11px] font-medium border rounded-full px-2 py-0.5 ${getTagColor(tag)}`}
            >
              {tag}
            </span>
          ))}
          {internship.tags.length > 4 && (
            <span className="text-[11px] text-muted-foreground px-1">
              +{internship.tags.length - 4}
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <span className={`text-xs font-medium ${deadline.urgent ? "text-red-400" : "text-muted-foreground"}`}>
          {deadline.urgent && deadline.text !== "No deadline" && "⚠ "}
          {deadline.text}
        </span>
        <a
          href={internship.apply_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Apply Now
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  )
}
