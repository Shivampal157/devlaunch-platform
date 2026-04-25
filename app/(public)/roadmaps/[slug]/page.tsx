"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Check, ExternalLink, ChevronDown, ChevronUp, Lock } from "lucide-react"
import { dsaRoadmap, webDevRoadmap, allRoadmaps, type Roadmap } from "@/lib/roadmaps/dsa"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

const roadmapMap: Record<string, Roadmap> = {
  dsa: dsaRoadmap,
  "full-stack-web": webDevRoadmap,
}

const difficultyColor = {
  beginner: "text-green-400",
  intermediate: "text-amber-400",
  advanced: "text-red-400",
}

export default function RoadmapPage() {
  const { slug } = useParams<{ slug: string }>()
  const roadmap = roadmapMap[slug]
  const roadmapMeta = allRoadmaps.find((r) => r.id === slug)
  
  const [completedNodes, setCompletedNodes] = useState<Set<string>>(new Set())
  const [expandedPhases, setExpandedPhases] = useState<Set<string>>(new Set(["phase-1"]))
  const [userId, setUserId] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const load = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserId(user.id)
        const { data } = await supabase
          .from("roadmap_progress")
          .select("completed_nodes")
          .eq("user_id", user.id)
          .eq("roadmap_id", slug)
          .single()
        if (data?.completed_nodes) {
          setCompletedNodes(new Set(data.completed_nodes))
        }
      }
      setLoaded(true)
    }
    load()
  }, [slug])

  const toggleNode = async (nodeId: string) => {
    if (!userId) { toast.error("Sign in to track progress"); return }
    
    const newCompleted = new Set(completedNodes)
    if (newCompleted.has(nodeId)) {
      newCompleted.delete(nodeId)
    } else {
      newCompleted.add(nodeId)
    }
    setCompletedNodes(newCompleted)

    const supabase = createClient()
    await supabase.from("roadmap_progress").upsert({
      user_id: userId, roadmap_id: slug,
      completed_nodes: Array.from(newCompleted),
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_id,roadmap_id" })
    
    if (!completedNodes.has(nodeId)) toast.success("Topic marked complete ✓")
  }

  const togglePhase = (phaseId: string) => {
    setExpandedPhases((prev) => {
      const next = new Set(prev)
      if (next.has(phaseId)) next.delete(phaseId)
      else next.add(phaseId)
      return next
    })
  }

  if (!roadmap) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-muted-foreground mb-4">This roadmap is coming soon!</p>
        <Link href="/roadmaps" className="text-primary hover:underline">Browse all roadmaps →</Link>
      </div>
    )
  }

  const totalNodes = roadmap.phases.reduce((acc, p) => acc + p.nodes.length, 0)
  const progress = totalNodes > 0 ? Math.round((completedNodes.size / totalNodes) * 100) : 0

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <Link href="/roadmaps" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4" />
        All Roadmaps
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="text-4xl mb-3">{roadmapMeta?.icon ?? "📚"}</div>
        <h1 className="text-3xl font-bold mb-2">{roadmap.title}</h1>
        <p className="text-muted-foreground mb-5">{roadmap.description}</p>

        {/* Progress */}
        {loaded && (
          <div className="rounded-xl border border-border/50 bg-card p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Your Progress</span>
              <span className="text-sm font-bold text-primary">{progress}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {completedNodes.size}/{totalNodes} topics completed
              {!userId && " · Sign in to track progress"}
            </p>
          </div>
        )}
      </div>

      {/* Phases */}
      <div className="space-y-4">
        {roadmap.phases.map((phase, phaseIndex) => {
          const isExpanded = expandedPhases.has(phase.id)
          const phaseCompleted = phase.nodes.filter((n) => completedNodes.has(n.id)).length
          const phaseTotal = phase.nodes.length

          return (
            <div key={phase.id} className="rounded-2xl border border-border/50 bg-card overflow-hidden">
              <button
                onClick={() => togglePhase(phase.id)}
                className="w-full flex items-center gap-4 p-5 text-left hover:bg-muted/30 transition-colors"
              >
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${phaseCompleted === phaseTotal ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-primary/10 text-primary border border-primary/20"}`}>
                  {phaseCompleted === phaseTotal ? <Check className="h-4 w-4" /> : phaseIndex + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold">{phase.title}</h3>
                  <p className="text-sm text-muted-foreground">{phase.description}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs text-muted-foreground">{phaseCompleted}/{phaseTotal}</span>
                  {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-border/50 divide-y divide-border/30">
                  {phase.nodes.map((node) => {
                    const isComplete = completedNodes.has(node.id)
                    return (
                      <div key={node.id} className={`p-5 ${isComplete ? "bg-green-500/5" : ""}`}>
                        <div className="flex items-start gap-4">
                          <button
                            onClick={() => toggleNode(node.id)}
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border-2 mt-0.5 transition-all ${isComplete ? "border-green-500 bg-green-500" : "border-border hover:border-primary"}`}
                          >
                            {isComplete && <Check className="h-3.5 w-3.5 text-white" />}
                          </button>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className={`font-semibold ${isComplete ? "line-through text-muted-foreground" : ""}`}>
                                {node.title}
                              </h4>
                              <span className={`text-[10px] font-medium ${difficultyColor[node.difficulty]}`}>
                                {node.difficulty}
                              </span>
                              <span className="text-[10px] text-muted-foreground">~{node.estimatedHours}h</span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-3">{node.description}</p>
                            {node.resources.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {node.resources.map((res) => (
                                  <a
                                    key={res.name}
                                    href={res.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1 text-[11px] text-primary hover:underline"
                                  >
                                    <ExternalLink className="h-3 w-3" />
                                    {res.name}
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Coming soon for other roadmaps */}
      <div className="mt-6 rounded-2xl border border-border/50 bg-card/50 p-6 text-center">
        <Lock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">More roadmaps (DevOps, ML, Android) coming soon!</p>
      </div>
    </div>
  )
}
