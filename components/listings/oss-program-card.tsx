"use client"

import { useState } from "react"
import { ExternalLink, ChevronDown, ChevronUp, DollarSign, Calendar, Zap } from "lucide-react"
import type { OSSProgram } from "@/types/database"

interface OSSProgramCardProps {
  program: OSSProgram
}

const difficultyConfig = {
  beginner: { label: "Beginner", color: "text-green-400 bg-green-500/10 border-green-500/20" },
  intermediate: { label: "Intermediate", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  advanced: { label: "Advanced", color: "text-red-400 bg-red-500/10 border-red-500/20" },
}

const programColors: Record<string, string> = {
  gsoc: "bg-blue-500/10",
  lfx: "bg-purple-500/10",
  outreachy: "bg-pink-500/10",
  mlh: "bg-red-500/10",
  hacktoberfest: "bg-orange-500/10",
}

function getProgramColor(name: string): string {
  const key = name.toLowerCase().replace(/\s/g, "")
  for (const [k, v] of Object.entries(programColors)) {
    if (key.includes(k)) return v
  }
  return "bg-primary/10"
}

export function OSSProgramCard({ program }: OSSProgramCardProps) {
  const [expanded, setExpanded] = useState(false)
  const difficulty = program.difficulty ? difficultyConfig[program.difficulty] : null
  const bgColor = getProgramColor(program.name)

  return (
    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${bgColor} text-lg font-bold`}>
            {program.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={program.logo_url} alt={program.name} className="h-8 w-8 object-contain" />
            ) : (
              program.short_name?.[0] ?? program.name[0]
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-bold text-base">{program.name}</h3>
                {program.short_name && program.short_name !== program.name && (
                  <p className="text-xs text-primary font-medium">{program.short_name}</p>
                )}
                {program.org_name && (
                  <p className="text-xs text-muted-foreground mt-0.5">by {program.org_name}</p>
                )}
              </div>
              {program.is_accepting && (
                <span className="flex items-center gap-1 shrink-0 text-[11px] font-semibold text-green-400 bg-green-500/10 border border-green-500/20 rounded-full px-2.5 py-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                  Accepting
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Key stats */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {program.stipend_usd && (
            <div className="rounded-lg bg-muted/50 px-3 py-2">
              <div className="flex items-center gap-1 text-xs font-semibold text-green-400">
                <DollarSign className="h-3 w-3" />
                ${program.stipend_usd.toLocaleString()}
              </div>
              <div className="text-[10px] text-muted-foreground">Stipend</div>
            </div>
          )}
          {difficulty && (
            <div className={`rounded-lg border px-3 py-2 ${difficulty.color}`}>
              <div className="text-xs font-semibold">{difficulty.label}</div>
              <div className="text-[10px] opacity-70">Difficulty</div>
            </div>
          )}
          {program.year && (
            <div className="rounded-lg bg-muted/50 px-3 py-2">
              <div className="text-xs font-semibold">{program.year}</div>
              <div className="text-[10px] text-muted-foreground">Edition</div>
            </div>
          )}
        </div>

        {/* Timeline */}
        {(program.timeline_start || program.timeline_end) && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
            <Calendar className="h-3.5 w-3.5" />
            <span>
              {program.timeline_start
                ? new Date(program.timeline_start).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
                : "?"}{" "}
              —{" "}
              {program.timeline_end
                ? new Date(program.timeline_end).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                : "?"}
            </span>
          </div>
        )}

        {/* Tags */}
        {program.tags && program.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {program.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="text-[11px] bg-muted/50 text-muted-foreground border border-border/50 rounded-full px-2 py-0.5">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Description preview */}
        <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-2">
          {program.description}
        </p>

        {/* Expand button */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors mb-4"
        >
          {expanded ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              Show less
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              Learn more + tips
            </>
          )}
        </button>

        {/* Expanded content */}
        {expanded && (
          <div className="border-t border-border/50 pt-4 space-y-4">
            {program.description && (
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">About</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{program.description}</p>
              </div>
            )}

            {program.tips && program.tips.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <Zap className="h-3.5 w-3.5 text-amber-400" />
                  <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Tips to Get Selected</h4>
                </div>
                <ul className="space-y-1.5">
                  {program.tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="shrink-0 text-xs font-bold text-primary mt-0.5">{i + 1}.</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <div />
          {program.apply_url && (
            <a
              href={program.apply_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Official Website
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
