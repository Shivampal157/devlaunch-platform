"use client"

import { Trophy, MapPin, Users, Clock, ExternalLink, Bookmark, BookmarkCheck, Wifi, MonitorSpeaker, Map } from "lucide-react"
import type { Hackathon } from "@/types/database"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface HackathonCardProps {
  hackathon: Hackathon
  savedIds?: string[]
}

const modeConfig = {
  online: { label: "Online", color: "text-green-400 bg-green-500/10 border-green-500/20", icon: Wifi },
  offline: { label: "Offline", color: "text-amber-400 bg-amber-500/10 border-amber-500/20", icon: Map },
  hybrid: { label: "Hybrid", color: "text-blue-400 bg-blue-500/10 border-blue-500/20", icon: MonitorSpeaker },
}

function getDeadlineText(deadline: string | null): { text: string; urgent: boolean } {
  if (!deadline) return { text: "Open", urgent: false }
  const days = Math.ceil((new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  if (days < 0) return { text: "Registration closed", urgent: true }
  if (days === 0) return { text: "Last day to register!", urgent: true }
  if (days <= 7) return { text: `${days} days to register`, urgent: true }
  return { text: `Register by ${new Date(deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`, urgent: false }
}

const gradients = [
  "from-blue-600/30 to-purple-600/30",
  "from-green-600/30 to-teal-600/30",
  "from-orange-600/30 to-red-600/30",
  "from-pink-600/30 to-rose-600/30",
  "from-violet-600/30 to-indigo-600/30",
  "from-cyan-600/30 to-blue-600/30",
]

export function HackathonCard({ hackathon, savedIds = [] }: HackathonCardProps) {
  const [saved, setSaved] = useState(savedIds.includes(hackathon.id))
  const [saving, setSaving] = useState(false)
  const deadline = getDeadlineText(hackathon.deadline)
  const mode = hackathon.mode ? modeConfig[hackathon.mode] : null
  const ModeIcon = mode?.icon ?? Trophy
  const gradientClass = gradients[hackathon.name.charCodeAt(0) % gradients.length]

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { toast.error("Sign in to save hackathons"); return }
      if (saved) {
        await supabase.from("saved_items").delete()
          .eq("user_id", user.id).eq("item_id", hackathon.id).eq("item_type", "hackathon")
        setSaved(false)
        toast.success("Removed from saved")
      } else {
        await supabase.from("saved_items").insert({ user_id: user.id, item_id: hackathon.id, item_type: "hackathon" })
        setSaved(true)
        toast.success("Saved to bookmarks ✓")
      }
    } finally { setSaving(false) }
  }

  return (
    <div className="group rounded-2xl border border-border/50 bg-card overflow-hidden card-hover">
      {/* Banner */}
      <div className={`relative h-28 bg-gradient-to-br ${gradientClass} flex items-center justify-center`}>
        {hackathon.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={hackathon.image_url} alt={hackathon.name} className="h-full w-full object-cover" />
        ) : (
          <Trophy className="h-12 w-12 text-white/30" />
        )}
        {hackathon.is_featured && (
          <div className="absolute top-2.5 left-2.5 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-bold text-white">
            ⭐ FEATURED
          </div>
        )}
        <button
          onClick={handleSave}
          disabled={saving}
          className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-lg bg-black/40 text-white hover:bg-black/60 transition-colors"
        >
          {saved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
        </button>
      </div>

      <div className="p-5">
        {/* Title + organizer */}
        <div className="mb-3">
          <h3 className="font-bold text-base leading-tight mb-0.5">{hackathon.name}</h3>
          {hackathon.organizer && (
            <p className="text-xs text-muted-foreground">by {hackathon.organizer}</p>
          )}
        </div>

        {/* Mode + location */}
        <div className="flex flex-wrap gap-2 mb-3">
          {mode && (
            <span className={`flex items-center gap-1 text-[11px] font-medium border rounded-full px-2.5 py-0.5 ${mode.color}`}>
              <ModeIcon className="h-3 w-3" />
              {mode.label}
            </span>
          )}
          {hackathon.location && (
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {hackathon.location}
            </span>
          )}
        </div>

        {/* Prize + team size */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          {hackathon.prize_pool && (
            <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-2">
              <div className="text-xs text-amber-400 font-semibold">{hackathon.prize_pool}</div>
              <div className="text-[10px] text-muted-foreground">Prize Pool</div>
            </div>
          )}
          <div className="rounded-lg bg-muted/50 border border-border/50 px-3 py-2">
            <div className="flex items-center gap-1 text-xs font-semibold">
              <Users className="h-3 w-3 text-muted-foreground" />
              {hackathon.team_size_min === hackathon.team_size_max
                ? `${hackathon.team_size_min} members`
                : `${hackathon.team_size_min}–${hackathon.team_size_max} members`}
            </div>
            <div className="text-[10px] text-muted-foreground">Team Size</div>
          </div>
        </div>

        {/* Domain tags */}
        {hackathon.domain_tags && hackathon.domain_tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {hackathon.domain_tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-[11px] bg-muted/50 text-muted-foreground border border-border/50 rounded-full px-2 py-0.5">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <div className="flex items-center gap-1.5 text-xs">
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            <span className={deadline.urgent ? "text-red-400 font-medium" : "text-muted-foreground"}>
              {deadline.text}
            </span>
          </div>
          {hackathon.register_url && (
            <a
              href={hackathon.register_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Register
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
