import Link from "next/link"
import { Map, Clock, BookOpen } from "lucide-react"
import { allRoadmaps } from "@/lib/roadmaps/dsa"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Developer Roadmaps 2025 — DSA, Full Stack, DevOps, ML | DevLaunch",
  description: "Structured learning roadmaps for developers. DSA, Full Stack Web Dev, DevOps, Machine Learning with curated resources and progress tracking.",
}

const difficultyConfig = {
  beginner: { label: "Beginner", color: "text-green-400 bg-green-500/10 border-green-500/20" },
  intermediate: { label: "Intermediate", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  advanced: { label: "Advanced", color: "text-red-400 bg-red-500/10 border-red-500/20" },
}

export default function RoadmapsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-10">
        <div className="flex items-center gap-2 text-primary text-sm font-medium mb-2">
          <Map className="h-4 w-4" />
          Learning Roadmaps
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-3">Developer Roadmaps 2025</h1>
        <p className="text-muted-foreground max-w-2xl">
          Structured, curated paths to master development skills. Track your progress, 
          find resources, and level up systematically.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {allRoadmaps.map((roadmap) => {
          const diff = difficultyConfig[roadmap.difficulty as keyof typeof difficultyConfig]
          return (
            <Link
              key={roadmap.id}
              href={`/roadmaps/${roadmap.id}`}
              className="group rounded-2xl border border-border/50 bg-card p-6 card-hover"
            >
              <div className="text-4xl mb-4">{roadmap.icon}</div>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{roadmap.title}</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{roadmap.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{roadmap.weeks}w</span>
                  <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" />{roadmap.nodes} topics</span>
                </div>
                <span className={`text-[11px] font-medium border rounded-full px-2.5 py-0.5 ${diff.color}`}>
                  {diff.label}
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
