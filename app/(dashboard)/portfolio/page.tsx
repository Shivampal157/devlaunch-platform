"use client"

import { useState, useEffect } from "react"
import { Save, Eye, Globe, Plus, Trash2, X, ExternalLink } from "lucide-react"
import { GithubIcon } from "@/components/shared/icons"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import type { Portfolio } from "@/types/database"

interface Project {
  id: string; name: string; description: string; techStack: string[]
  github: string; live: string; imageUrl: string; stars?: number
}

interface PortfolioContent {
  headline: string; bio: string; skills: string[]
  projects: Project[]
  socialLinks: { github: string; linkedin: string; twitter: string; website: string }
  theme: "dark" | "light" | "hacker"
  accentColor: string
}

const THEMES = [
  { id: "dark", label: "Dark", bg: "bg-zinc-900", text: "text-white" },
  { id: "light", label: "Light", bg: "bg-white", text: "text-gray-900" },
  { id: "hacker", label: "Hacker", bg: "bg-black", text: "text-green-400" },
] as const

const ACCENT_COLORS = [
  { value: "#3b82f6", label: "Blue", class: "bg-blue-500" },
  { value: "#10b981", label: "Green", class: "bg-emerald-500" },
  { value: "#8b5cf6", label: "Purple", class: "bg-violet-500" },
  { value: "#f59e0b", label: "Amber", class: "bg-amber-500" },
  { value: "#ef4444", label: "Red", class: "bg-red-500" },
]

const defaultContent: PortfolioContent = {
  headline: "", bio: "", skills: [],
  projects: [],
  socialLinks: { github: "", linkedin: "", twitter: "", website: "" },
  theme: "dark",
  accentColor: "#3b82f6",
}

const inp = "w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"

export default function PortfolioPage() {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null)
  const [content, setContent] = useState<PortfolioContent>(defaultContent)
  const [username, setUsername] = useState("")
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [activeSection, setActiveSection] = useState<"profile" | "projects" | "appearance" | "settings">("profile")
  const [ghUsername, setGhUsername] = useState("")
  const [ghRepos, setGhRepos] = useState<{ name: string; description: string; language: string; stargazers_count: number; html_url: string }[]>([])
  const [loadingRepos, setLoadingRepos] = useState(false)
  const [newSkill, setNewSkill] = useState("")

  useEffect(() => {
    const loadPortfolio = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase.from("portfolios").select("*").eq("user_id", user.id).single()
      if (data && 'id' in data) {
        setPortfolio(data as Portfolio)
        setUsername((data as Portfolio).username)
        const typedData = data as Portfolio
        const c: PortfolioContent = {
          ...defaultContent,
          headline: typedData.headline ?? "",
          bio: typedData.bio ?? "",
          theme: (typedData.theme as PortfolioContent["theme"]) ?? "dark",
          skills: typedData.skills ?? [],
          projects: (typedData.projects as unknown as Project[]) ?? [],
          socialLinks: (typedData.social_links as unknown as PortfolioContent["socialLinks"]) ?? defaultContent.socialLinks,
          accentColor: defaultContent.accentColor,
        }
        setContent(c)
      } else {
        // Set username from user profile
        const { data: userData } = await supabase.from("users").select("username, github_username, name, bio").eq("id", user.id).single()
        if (userData && 'username' in userData) {
          const u = userData as { username: string | null; github_username: string | null; name: string | null; bio: string | null }
          setUsername(u.username ?? u.github_username ?? "")
          setGhUsername(u.github_username ?? "")
          setContent((c) => ({ ...c, bio: u.bio ?? "" }))
        }
      }
    }
    loadPortfolio()
  }, [])

  const save = async (isPublish = false) => {
    if (isPublish) setPublishing(true); else setSaving(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const payload = {
        user_id: user.id, username: username.toLowerCase().replace(/[^a-z0-9-]/g, ""),
        bio: content.bio, theme: content.theme, headline: content.headline,
        projects: content.projects as unknown as Record<string, unknown>[],
        skills: content.skills,
        social_links: content.socialLinks as unknown as Record<string, unknown>,
        is_published: isPublish ? true : (portfolio?.is_published ?? false),
        updated_at: new Date().toISOString(),
      }

      if (portfolio) {
        await supabase.from("portfolios").update(payload).eq("id", portfolio.id)
      } else {
        const { data: newPortfolio } = await supabase.from("portfolios").insert(payload).select().single()
        if (newPortfolio) setPortfolio(newPortfolio as unknown as Portfolio)
      }

      // Update username in users table
      await supabase.from("users").update({ username: payload.username }).eq("id", user.id)
      toast.success(isPublish ? "Portfolio published! ✓" : "Portfolio saved ✓")
    } catch {
      toast.error("Failed to save portfolio")
    } finally {
      if (isPublish) setPublishing(false); else setSaving(false)
    }
  }

  const importGithub = async () => {
    if (!ghUsername) { toast.error("Enter your GitHub username"); return }
    setLoadingRepos(true)
    try {
      const res = await fetch(`https://api.github.com/users/${ghUsername}/repos?sort=stars&per_page=12`)
      if (!res.ok) throw new Error("GitHub user not found")
      const repos = await res.json()
      setGhRepos(repos)
    } catch {
      toast.error("Failed to fetch GitHub repos")
    } finally {
      setLoadingRepos(false)
    }
  }

  const addGithubRepo = (repo: typeof ghRepos[0]) => {
    const project: Project = {
      id: crypto.randomUUID(), name: repo.name, description: repo.description ?? "",
      techStack: repo.language ? [repo.language] : [], github: repo.html_url, live: "", imageUrl: "", stars: repo.stargazers_count,
    }
    setContent((c) => ({ ...c, projects: [...c.projects, project] }))
    toast.success(`Added ${repo.name} ✓`)
  }

  const removeProject = (id: string) => setContent((c) => ({ ...c, projects: c.projects.filter((p) => p.id !== id) }))
  const updateProject = (id: string, field: keyof Project, value: string | string[]) =>
    setContent((c) => ({ ...c, projects: c.projects.map((p) => p.id === id ? { ...p, [field]: value } : p) }))

  const addSkill = () => {
    if (newSkill && !content.skills.includes(newSkill)) {
      setContent((c) => ({ ...c, skills: [...c.skills, newSkill] }))
      setNewSkill("")
    }
  }
  const removeSkill = (skill: string) => setContent((c) => ({ ...c, skills: c.skills.filter((s) => s !== skill) }))

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Portfolio Builder</h1>
          <p className="text-sm text-muted-foreground">
            Your public portfolio at{" "}
            <span className="text-primary font-medium">devlaunch.io/u/{username || "username"}</span>
          </p>
        </div>
        <div className="flex gap-2">
          {portfolio?.is_published && username && (
            <a href={`/u/${username}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-lg border border-border/50 px-3 py-2 text-xs font-medium hover:bg-muted/50 transition-colors">
              <Eye className="h-3.5 w-3.5" /> View Live
            </a>
          )}
          <button onClick={() => save(false)} disabled={saving} className="flex items-center gap-1.5 rounded-lg border border-border/50 px-3 py-2 text-xs font-medium hover:bg-muted/50 transition-colors">
            <Save className="h-3.5 w-3.5" /> {saving ? "Saving..." : "Save Draft"}
          </button>
          <button onClick={() => save(true)} disabled={publishing} className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
            <Globe className="h-3.5 w-3.5" /> {publishing ? "Publishing..." : portfolio?.is_published ? "Update" : "Publish"}
          </button>
        </div>
      </div>

      {/* Section tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(["profile", "projects", "appearance", "settings"] as const).map((s) => (
          <button key={s} onClick={() => setActiveSection(s)} className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors ${activeSection === s ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground hover:text-foreground"}`}>
            {s}
          </button>
        ))}
      </div>

      {/* Profile Section */}
      {activeSection === "profile" && (
        <div className="space-y-5 rounded-xl border border-border/50 bg-card p-6">
          <h2 className="font-semibold">Profile Information</h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Headline</label>
              <input className={inp + " mt-1"} placeholder="Full Stack Developer | GSoC 2025 | Open Source Enthusiast" value={content.headline} onChange={(e) => setContent((c) => ({ ...c, headline: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Bio</label>
              <textarea className={inp + " mt-1 resize-none"} rows={4} placeholder="I'm a passionate developer who loves building things that matter..." value={content.bio} onChange={(e) => setContent((c) => ({ ...c, bio: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Skills</label>
              <div className="flex flex-wrap gap-1.5 mt-2 mb-2">
                {content.skills.map((skill) => (
                  <span key={skill} className="flex items-center gap-1 text-[11px] bg-primary/10 text-primary rounded-full px-2.5 py-0.5">
                    {skill}<button onClick={() => removeSkill(skill)}><X className="h-2.5 w-2.5" /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input className={inp + " flex-1"} placeholder="Add skill (e.g., React, Python)" value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill() } }} />
                <button onClick={addSkill} className="rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground"><Plus className="h-4 w-4" /></button>
              </div>
            </div>

            <div className="pt-2 border-t border-border/50">
              <h3 className="text-sm font-semibold mb-3">Social Links</h3>
              <div className="grid grid-cols-2 gap-3">
                {(Object.keys(content.socialLinks) as Array<keyof typeof content.socialLinks>).map((key) => (
                  <div key={key}>
                    <label className="text-xs font-medium text-muted-foreground capitalize">{key}</label>
                    <input className={inp + " mt-1"} placeholder={key === "github" ? "github.com/username" : key === "linkedin" ? "linkedin.com/in/username" : `https://${key}.com`} value={content.socialLinks[key]} onChange={(e) => setContent((c) => ({ ...c, socialLinks: { ...c.socialLinks, [key]: e.target.value } }))} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Projects Section */}
      {activeSection === "projects" && (
        <div className="space-y-5">
          {/* Import from GitHub */}
          <div className="rounded-xl border border-border/50 bg-card p-5">
            <h2 className="font-semibold mb-3">Import from GitHub</h2>
            <div className="flex gap-2 mb-4">
              <input className={inp + " flex-1"} placeholder="Your GitHub username" value={ghUsername} onChange={(e) => setGhUsername(e.target.value)} />
              <button onClick={importGithub} disabled={loadingRepos} className="flex items-center gap-1.5 rounded-lg bg-foreground px-4 py-2 text-xs font-semibold text-background hover:bg-foreground/90 transition-colors">
                <GithubIcon className="h-3.5 w-3.5" />
                {loadingRepos ? "Loading..." : "Fetch Repos"}
              </button>
            </div>
            {ghRepos.length > 0 && (
              <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                {ghRepos.map((repo) => {
                  const alreadyAdded = content.projects.some((p) => p.github === repo.html_url)
                  return (
                    <div key={repo.name} className="flex items-start justify-between gap-2 rounded-lg border border-border/50 p-2.5">
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">{repo.name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{repo.language} · ⭐ {repo.stargazers_count}</p>
                      </div>
                      <button
                        onClick={() => addGithubRepo(repo)}
                        disabled={alreadyAdded}
                        className={`shrink-0 rounded text-[10px] px-2 py-1 ${alreadyAdded ? "bg-green-500/10 text-green-400" : "bg-primary/10 text-primary hover:bg-primary/20"}`}
                      >
                        {alreadyAdded ? "Added" : "Add"}
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Manual projects */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="font-semibold">Your Projects ({content.projects.length})</h2>
              <button
                onClick={() => setContent((c) => ({ ...c, projects: [...c.projects, { id: crypto.randomUUID(), name: "", description: "", techStack: [], github: "", live: "", imageUrl: "" }] }))}
                className="flex items-center gap-1.5 rounded-lg border border-border/50 px-3 py-1.5 text-xs hover:bg-muted/50 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" /> Add Manually
              </button>
            </div>
            {content.projects.map((proj) => (
              <div key={proj.id} className="rounded-xl border border-border/50 bg-card p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm font-semibold">{proj.name || "New Project"}</span>
                  <button onClick={() => removeProject(proj.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
                <input className={inp} placeholder="Project name" value={proj.name} onChange={(e) => updateProject(proj.id, "name", e.target.value)} />
                <textarea className={inp + " resize-none"} rows={2} placeholder="Brief description" value={proj.description} onChange={(e) => updateProject(proj.id, "description", e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
                  <input className={inp} placeholder="GitHub URL" value={proj.github} onChange={(e) => updateProject(proj.id, "github", e.target.value)} />
                  <input className={inp} placeholder="Live URL" value={proj.live} onChange={(e) => updateProject(proj.id, "live", e.target.value)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Appearance Section */}
      {activeSection === "appearance" && (
        <div className="rounded-xl border border-border/50 bg-card p-6 space-y-6">
          <h2 className="font-semibold">Theme</h2>
          <div className="grid grid-cols-3 gap-3">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                onClick={() => setContent((c) => ({ ...c, theme: theme.id }))}
                className={`rounded-xl border-2 p-4 transition-all ${content.theme === theme.id ? "border-primary" : "border-border/50"}`}
              >
                <div className={`rounded-lg ${theme.bg} h-20 mb-2 flex items-center justify-center`}>
                  <span className={`text-xs font-bold ${theme.text}`}>Abc</span>
                </div>
                <p className="text-xs font-medium">{theme.label}</p>
              </button>
            ))}
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Accent Color</h3>
            <div className="flex gap-3">
              {ACCENT_COLORS.map((color) => (
                <button
                  key={color.value}
                  onClick={() => setContent((c) => ({ ...c, accentColor: color.value }))}
                  className={`h-8 w-8 rounded-full ${color.class} transition-all ${content.accentColor === color.value ? "ring-2 ring-offset-2 ring-offset-background ring-primary scale-110" : ""}`}
                  title={color.label}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Settings Section */}
      {activeSection === "settings" && (
        <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
          <h2 className="font-semibold">Portfolio Settings</h2>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Username (URL)</label>
            <div className="flex items-center mt-1.5 rounded-lg border border-border/50 bg-background overflow-hidden">
              <span className="px-3 py-2 text-sm text-muted-foreground bg-muted/30 border-r border-border/50">devlaunch.io/u/</span>
              <input
                className="flex-1 px-3 py-2 text-sm bg-transparent focus:outline-none"
                placeholder="yourname"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Custom Domain</label>
            <div className="mt-1.5 rounded-xl border border-border/50 bg-muted/20 p-4">
              <p className="text-sm font-medium mb-1">Custom domains coming soon</p>
              <p className="text-xs text-muted-foreground">For now, publish instantly with your free DevLaunch URL.</p>
            </div>
          </div>

          <div className="rounded-xl border border-border/50 p-4">
            <p className="text-sm font-semibold mb-1">Portfolio Status</p>
            <p className="text-xs text-muted-foreground mb-3">
              {portfolio?.is_published
                ? "Your portfolio is live and publicly visible."
                : "Your portfolio is saved as a draft. Publish to make it public."}
            </p>
            {portfolio?.is_published && username && (
              <a
                href={`/u/${username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-primary hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                devlaunch.io/u/{username}
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
