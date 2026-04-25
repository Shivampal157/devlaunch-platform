"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  FileText, User, Briefcase, BookOpen, ArrowRight,
  Target, TrendingUp, Clock, Plus, Star, Trophy
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { User as DbUser, Resume, Note, Internship, Hackathon } from "@/types/database"
import { toast } from "sonner"

interface DashboardData {
  user: DbUser | null
  resumes: Resume[]
  notes: Note[]
  savedInternships: Internship[]
  upcomingHackathons: Hackathon[]
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData>({
    user: null,
    resumes: [],
    notes: [],
    savedInternships: [],
    upcomingHackathons: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const supabase = createClient()
        const { data: { user: authUser } } = await supabase.auth.getUser()
        if (!authUser) return

        const [userRes, resumesRes, notesRes] = await Promise.all([
          supabase.from("users").select("*").eq("id", authUser.id).single(),
          supabase.from("resumes").select("*").eq("user_id", authUser.id).order("last_updated", { ascending: false }),
          supabase.from("notes").select("*").eq("user_id", authUser.id).order("updated_at", { ascending: false }).limit(3),
        ])

        // Fetch saved internships
        const savedRes = await supabase
          .from("saved_items")
          .select("item_id")
          .eq("user_id", authUser.id)
          .eq("item_type", "internship")
          .limit(3)

        let savedInternships: Internship[] = []
        if (savedRes.data && savedRes.data.length > 0) {
          const ids = savedRes.data.map((s) => (s as { item_id: string }).item_id)
          const { data: internships } = await supabase
            .from("internships")
            .select("*")
            .in("id", ids)
          savedInternships = internships ?? []
        }

        // Upcoming hackathons
        const { data: hackathons } = await supabase
          .from("hackathons")
          .select("*")
          .gte("deadline", new Date().toISOString())
          .order("deadline", { ascending: true })
          .limit(3)

        setData({
          user: userRes.data,
          resumes: resumesRes.data ?? [],
          notes: notesRes.data ?? [],
          savedInternships,
          upcomingHackathons: hackathons ?? [],
        })
      } catch (error) {
        toast.error("Failed to load dashboard")
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const { user, resumes, notes, savedInternships, upcomingHackathons } = data
  const greeting = getGreeting()

  if (loading) {
    return <DashboardSkeleton />
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Welcome */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">
            {greeting}, {user?.name?.split(" ")[0] ?? "Developer"} 👋
          </h1>
          <p className="text-muted-foreground">
            Build your resume, portfolio and applications from one dashboard.
          </p>
        </div>
        {user?.avatar_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatar_url} alt={user.name ?? ""} className="h-12 w-12 rounded-full border-2 border-border/50" />
        )}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Resumes", value: String(resumes.length), icon: FileText, color: "text-blue-400", href: "/resume/builder" },
          { label: "Best ATS", value: resumes.length > 0 ? `${Math.max(...resumes.map((r) => r.ats_score ?? 0))}%` : "—", icon: Target, color: "text-green-400", href: "/resume/builder" },
          { label: "Notes", value: String(notes.length), icon: BookOpen, color: "text-purple-400", href: "/notes" },
          { label: "Portfolio", value: user?.username ? "Live" : "Draft", icon: User, color: user?.username ? "text-emerald-400" : "text-muted-foreground", href: "/portfolio" },
        ].map((s) => (
          <Link key={s.label} href={s.href} className="group rounded-xl border border-border/50 bg-card p-4 hover:border-primary/30 transition-all">
            <div className="flex items-center justify-between mb-2">
              <s.icon className={`h-4 w-4 ${s.color}`} />
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { href: "/resume/builder", icon: FileText, label: "Build Resume", desc: "Create or edit", color: "bg-blue-500/10 text-blue-400" },
            { href: "/resume/builder", icon: Target, label: "Check ATS Score", desc: "Improve your resume", color: "bg-green-500/10 text-green-400" },
            { href: "/portfolio", icon: User, label: "Edit Portfolio", desc: "Update your profile", color: "bg-purple-500/10 text-purple-400" },
            { href: "/internships", icon: Briefcase, label: "Browse Jobs", desc: "10,000+ listings", color: "bg-amber-500/10 text-amber-400" },
          ].map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="flex flex-col gap-3 rounded-xl border border-border/50 bg-card p-4 hover:border-primary/30 hover:bg-card/80 transition-all group"
            >
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${action.color}`}>
                <action.icon className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-sm font-semibold">{action.label}</p>
                <p className="text-xs text-muted-foreground">{action.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Resumes */}
        <div className="lg:col-span-2 rounded-xl border border-border/50 bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">My Resumes</h2>
            <Link href="/resume/builder" className="flex items-center gap-1.5 text-xs text-primary hover:underline">
              <Plus className="h-3.5 w-3.5" />
              New Resume
            </Link>
          </div>
          {resumes.length > 0 ? (
            <div className="space-y-3">
              {resumes.slice(0, 3).map((resume) => (
                <div key={resume.id} className="flex items-center justify-between gap-3 rounded-lg border border-border/50 p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                      <FileText className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{resume.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Updated {new Date(resume.last_updated).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {resume.ats_score != null && (
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        resume.ats_score >= 80
                          ? "bg-green-500/10 text-green-400"
                          : resume.ats_score >= 60
                          ? "bg-amber-500/10 text-amber-400"
                          : "bg-red-500/10 text-red-400"
                      }`}>
                        {resume.ats_score}%
                      </span>
                    )}
                    <Link
                      href="/resume/builder"
                      className="text-xs text-primary hover:underline"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <FileText className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No resumes yet</p>
              <Link href="/resume/builder" className="mt-2 text-sm text-primary hover:underline">
                Create your first resume →
              </Link>
            </div>
          )}
        </div>

        {/* Upcoming Deadlines */}
        <div className="rounded-xl border border-border/50 bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <h2 className="font-semibold">Upcoming Deadlines</h2>
          </div>
          {upcomingHackathons.length > 0 ? (
            <div className="space-y-3">
              {upcomingHackathons.map((h) => {
                const days = h.deadline
                  ? Math.ceil((new Date(h.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                  : null
                return (
                  <div key={h.id} className="flex items-start gap-2.5">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/10">
                      <Trophy className="h-3.5 w-3.5 text-amber-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{h.name}</p>
                      {days !== null && (
                        <p className={`text-xs ${days <= 7 ? "text-red-400" : "text-muted-foreground"}`}>
                          {days === 0 ? "Today!" : `${days} days left`}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
              <Link href="/hackathons" className="block text-xs text-primary hover:underline pt-1">
                View all hackathons →
              </Link>
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-sm text-muted-foreground">No upcoming deadlines</p>
              <Link href="/hackathons" className="mt-1 text-sm text-primary hover:underline block">
                Browse hackathons →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Saved Internships + Recent Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Saved Internships */}
        <div className="rounded-xl border border-border/50 bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-amber-400" />
              <h2 className="font-semibold">Saved Internships</h2>
            </div>
            <Link href="/internships" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          {savedInternships.length > 0 ? (
            <div className="space-y-2.5">
              {savedInternships.map((job) => (
                <div key={job.id} className="flex items-center gap-3 rounded-lg border border-border/50 p-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted/50 text-sm font-bold">
                    {job.company[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{job.role}</p>
                    <p className="text-xs text-muted-foreground truncate">{job.company}</p>
                  </div>
                  <a href={job.apply_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline shrink-0">
                    Apply
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-sm text-muted-foreground">No saved internships</p>
              <Link href="/internships" className="mt-1 text-sm text-primary hover:underline block">
                Browse internships →
              </Link>
            </div>
          )}
        </div>

        {/* Recent Notes */}
        <div className="rounded-xl border border-border/50 bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-purple-400" />
              <h2 className="font-semibold">Recent Notes</h2>
            </div>
            <Link href="/notes" className="flex items-center gap-1 text-xs text-primary hover:underline">
              <Plus className="h-3.5 w-3.5" />
              New Note
            </Link>
          </div>
          {notes.length > 0 ? (
            <div className="space-y-2.5">
              {notes.map((note) => (
                <div key={note.id} className="rounded-lg border border-border/50 p-3">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="text-sm font-medium truncate">{note.title}</p>
                    {note.is_public && (
                      <span className="text-[10px] bg-green-500/10 text-green-400 border border-green-500/20 px-1.5 py-0.5 rounded-full shrink-0">
                        Public
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(note.updated_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-sm text-muted-foreground">No notes yet</p>
              <Link href="/notes" className="mt-1 text-sm text-primary hover:underline block">
                Create first note →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Roadmap Progress */}
      <div className="rounded-xl border border-border/50 bg-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h2 className="font-semibold">Learning Roadmaps</h2>
          </div>
          <Link href="/roadmaps" className="text-xs text-primary hover:underline">Browse all</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { name: "DSA", total: 32, progress: 0 },
            { name: "Full Stack Web Dev", total: 28, progress: 0 },
            { name: "DevOps", total: 20, progress: 0 },
          ].map((roadmap) => (
            <Link
              key={roadmap.name}
              href={`/roadmaps/${roadmap.name.toLowerCase().replace(/\s+/g, "-")}`}
              className="rounded-lg border border-border/50 p-3 hover:border-primary/30 transition-colors group"
            >
              <p className="text-sm font-medium mb-2">{roadmap.name}</p>
              <div className="h-1.5 rounded-full bg-muted mb-1.5">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${(roadmap.progress / roadmap.total) * 100}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {roadmap.progress}/{roadmap.total} topics
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8 max-w-6xl animate-pulse">
      <div className="h-10 w-64 bg-muted/50 rounded-xl" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 bg-muted/50 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-28 bg-muted/50 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-52 bg-muted/50 rounded-xl" />
        <div className="h-52 bg-muted/50 rounded-xl" />
      </div>
    </div>
  )
}
