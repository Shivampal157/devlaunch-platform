"use client"

import { Suspense } from "react"
import { useState, useEffect, useCallback, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { Save, Download, Target, Plus, Trash2, X, FileUp } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { calculateATSScore, type ATSResult } from "@/lib/ats/scorer"

interface PersonalInfo {
  name: string; title: string; email: string; phone: string; location: string
  github: string; linkedin: string; portfolio: string; summary: string
}
interface Experience {
  id: string; company: string; role: string; startDate: string; endDate: string
  location: string; description: string; isCurrent: boolean
}
interface Education {
  id: string; college: string; degree: string; branch: string
  startYear: string; endYear: string; cgpa: string
}
interface Project {
  id: string; name: string; description: string; techStack: string[]
  github: string; live: string; startDate: string; endDate: string
}
interface Skill {
  category: string; items: string[]
}
interface Achievement {
  id: string; text: string
}
interface OpenSource {
  id: string; org: string; title: string; link: string; description: string; status: "Merged" | "Open"
}

interface ResumeContent {
  personal: PersonalInfo
  experiences: Experience[]
  education: Education[]
  projects: Project[]
  skills: Skill[]
  achievements: Achievement[]
  openSource: OpenSource[]
}

const defaultContent: ResumeContent = {
  personal: { name: "", title: "", email: "", phone: "", location: "", github: "", linkedin: "", portfolio: "", summary: "" },
  experiences: [],
  education: [],
  projects: [],
  skills: [{ category: "Languages", items: [] }, { category: "Frameworks", items: [] }, { category: "Tools", items: [] }],
  achievements: [],
  openSource: [],
}

const TABS = ["Personal", "Experience", "Education", "Projects", "Open Source", "Skills", "Achievements"]

export default function ResumeBuilderPageWrapper() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="animate-pulse text-muted-foreground">Loading resume builder...</div></div>}>
      <ResumeBuilderPage />
    </Suspense>
  )
}

function ResumeBuilderPage() {
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState(0)
  const [content, setContent] = useState<ResumeContent>(defaultContent)
  const [resumeId, setResumeId] = useState<string | null>(null)
  const [resumeTitle, setResumeTitle] = useState("My Resume")
  const [saving, setSaving] = useState(false)
  const [atsDialogOpen, setAtsDialogOpen] = useState(false)
  const [atsResult, setAtsResult] = useState<ATSResult | null>(null)
  const [jdText, setJdText] = useState("")
  const [scanning, setScanning] = useState(false)
  const [uploadedPdf, setUploadedPdf] = useState<File | null>(null)
  const autoSaveRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const persistATSResult = useCallback(async (result: ATSResult) => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from("ats_scans").insert({
      user_id: user.id, resume_id: resumeId ?? undefined, jd_text: jdText,
      total_score: result.totalScore, keyword_score: result.keywordScore,
      format_score: result.formatScore, section_score: result.sectionScore,
      action_verb_score: result.actionVerbScore,
      matched_keywords: result.matchedKeywords, missing_keywords: result.missingKeywords,
      suggestions: result.suggestions as unknown as Record<string, unknown>,
    })
    if (resumeId) {
      await supabase.from("resumes").update({ ats_score: result.totalScore }).eq("id", resumeId)
    }
  }, [jdText, resumeId])

  // Load existing resume
  useEffect(() => {
    const loadResume = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const id = searchParams.get("id")
      if (id) {
        const { data } = await supabase.from("resumes").select("*").eq("id", id).eq("user_id", user.id).single()
        if (data) {
          setResumeId(data.id)
          setResumeTitle(data.title)
          setContent((data.content as ResumeContent) ?? defaultContent)
        }
      } else {
        const { data: resumes } = await supabase.from("resumes").select("*").eq("user_id", user.id).order("last_updated", { ascending: false }).limit(1)
        if (resumes && resumes.length > 0) {
          setResumeId(resumes[0].id)
          setResumeTitle(resumes[0].title)
          setContent((resumes[0].content as ResumeContent) ?? defaultContent)
        }
      }
    }
    loadResume()
  }, [searchParams])

  const saveResume = useCallback(async (showToast = true) => {
    setSaving(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const payload = { user_id: user.id, title: resumeTitle, content: content as unknown as Record<string, unknown>, last_updated: new Date().toISOString() }

      if (resumeId) {
        await supabase.from("resumes").update(payload).eq("id", resumeId)
      } else {
        const { data } = await supabase.from("resumes").insert(payload).select("id").single()
        if (data) setResumeId((data as { id: string }).id)
      }
      if (showToast) toast.success("Resume saved ✓")
    } catch {
      toast.error("Failed to save resume")
    } finally {
      setSaving(false)
    }
  }, [content, resumeId, resumeTitle])

  // Auto-save debounced
  useEffect(() => {
    if (autoSaveRef.current) clearTimeout(autoSaveRef.current)
    autoSaveRef.current = setTimeout(() => saveResume(false), 3000)
    return () => { if (autoSaveRef.current) clearTimeout(autoSaveRef.current) }
  }, [content, saveResume])

  const exportPDF = () => {
    const printWindow = window.open("", "_blank")
    if (!printWindow) { toast.error("Please allow popups for PDF export"); return }
    const { personal, experiences, education, projects, skills, achievements, openSource } = content
    printWindow.document.write(`<!DOCTYPE html><html><head><title>${personal.name || "Resume"}</title><style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: 'Times New Roman', serif; font-size: 11pt; color: #000; background: #fff; padding: 0.5in; max-width: 8.5in; }
      h1 { font-size: 20pt; text-align: center; margin-bottom: 2px; }
      .contact { text-align: center; font-size: 9pt; color: #444; margin-bottom: 12px; }
      .contact a { color: #444; }
      hr { border: none; border-top: 1pt solid #000; margin: 8px 0; }
      h2 { font-size: 12pt; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1pt solid #000; padding-bottom: 2px; margin: 12px 0 6px; }
      .entry { margin-bottom: 8px; }
      .entry-header { display: flex; justify-content: space-between; }
      .entry-title { font-weight: bold; font-size: 11pt; }
      .entry-sub { font-style: italic; font-size: 10pt; }
      .entry-date { font-size: 10pt; color: #333; text-align: right; }
      ul { padding-left: 16px; }
      li { margin-bottom: 2px; font-size: 10.5pt; }
      .skills-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
      .skill-cat { margin-bottom: 4px; }
      .skill-cat strong { font-size: 10pt; }
      @media print { body { padding: 0.4in; } }
    </style></head><body>
    <h1>${personal.name}</h1>
    ${personal.title ? `<div style="text-align:center;font-size:11pt;margin-bottom:4px;">${personal.title}</div>` : ""}
    <div class="contact">
      ${[personal.email, personal.phone, personal.location, personal.github, personal.linkedin, personal.portfolio].filter(Boolean).join(" | ")}
    </div>
    ${personal.summary ? `<h2>Summary</h2><p style="font-size:10.5pt">${personal.summary}</p>` : ""}
    ${experiences.length > 0 ? `<h2>Experience</h2>${experiences.map((e) => `
      <div class="entry">
        <div class="entry-header">
          <span><span class="entry-title">${e.role}</span>, <span class="entry-sub">${e.company}</span>${e.location ? ` — ${e.location}` : ""}</span>
          <span class="entry-date">${e.startDate} — ${e.isCurrent ? "Present" : e.endDate}</span>
        </div>
        <ul>${e.description.split("\n").filter(Boolean).map((d) => `<li>${d.replace(/^[-•*]\s*/, "")}</li>`).join("")}</ul>
      </div>`).join("")}` : ""}
    ${education.length > 0 ? `<h2>Education</h2>${education.map((e) => `
      <div class="entry">
        <div class="entry-header">
          <span><span class="entry-title">${e.college}</span><span class="entry-sub"> — ${e.degree}${e.branch ? `, ${e.branch}` : ""}</span></span>
          <span class="entry-date">${e.startYear} — ${e.endYear}</span>
        </div>
        ${e.cgpa ? `<div style="font-size:10pt">CGPA: ${e.cgpa}</div>` : ""}
      </div>`).join("")}` : ""}
    ${projects.length > 0 ? `<h2>Projects</h2>${projects.map((p) => `
      <div class="entry">
        <div class="entry-header">
          <span class="entry-title">${p.name}${p.techStack.length ? ` | ${p.techStack.join(", ")}` : ""}</span>
          ${p.github || p.live ? `<span style="font-size:9pt">${[p.github, p.live].filter(Boolean).join(" | ")}</span>` : ""}
        </div>
        <ul>${p.description.split("\n").filter(Boolean).map((d) => `<li>${d.replace(/^[-•*]\s*/, "")}</li>`).join("")}</ul>
      </div>`).join("")}` : ""}
    ${openSource.length > 0 ? `<h2>Open Source</h2>${openSource.map((o) => `
      <div class="entry">
        <div class="entry-header">
          <span><span class="entry-title">${o.org}</span> — <span class="entry-sub">${o.title}</span></span>
          <span style="font-size:9pt;color:${o.status === "Merged" ? "green" : "blue"}">${o.status}</span>
        </div>
        <p style="font-size:10.5pt">${o.description}</p>
      </div>`).join("")}` : ""}
    ${skills.some((s) => s.items.length > 0) ? `<h2>Skills</h2><div class="skills-grid">${skills.filter((s) => s.items.length > 0).map((s) => `
      <div class="skill-cat"><strong>${s.category}:</strong> ${s.items.join(", ")}</div>`).join("")}</div>` : ""}
    ${achievements.filter((a) => a.text).length > 0 ? `<h2>Achievements</h2><ul>${achievements.filter((a) => a.text).map((a) => `<li>${a.text}</li>`).join("")}</ul>` : ""}
    </body></html>`)
    printWindow.document.close()
    setTimeout(() => { printWindow.print() }, 500)
    toast.success("PDF export started ✓")
  }

  const handleATSScan = async () => {
    if (!jdText.trim()) { toast.error("Paste a job description first"); return }
    setScanning(true)
    try {
      const resumeText = buildResumeText(content)
      const result = calculateATSScore(resumeText, jdText)
      setAtsResult(result)
      await persistATSResult(result)
      toast.success("ATS scan complete ✓")
    } finally { setScanning(false) }
  }

  const handlePDFATSScan = async () => {
    if (!jdText.trim()) { toast.error("Paste a job description first"); return }
    if (!uploadedPdf) { toast.error("Upload resume PDF first"); return }
    setScanning(true)
    try {
      const form = new FormData()
      form.append("resumePdf", uploadedPdf)
      form.append("jobDescription", jdText)

      const res = await fetch("/api/ai/ats-from-pdf", { method: "POST", body: form })
      const data = await res.json() as { ok?: boolean; error?: string; result?: ATSResult }
      if (!res.ok || !data.ok || !data.result) {
        throw new Error(data.error ?? "Failed to analyze PDF")
      }
      setAtsResult(data.result)
      await persistATSResult(data.result)
      toast.success("PDF ATS scan complete ✓")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to analyze PDF"
      toast.error(message)
    } finally {
      setScanning(false)
    }
  }

  const update = (fn: (prev: ResumeContent) => ResumeContent) => setContent(fn)

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-3">
          <input
            value={resumeTitle}
            onChange={(e) => setResumeTitle(e.target.value)}
            className="font-semibold bg-transparent border-b border-transparent hover:border-border focus:border-primary focus:outline-none text-sm px-1 py-0.5"
          />
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setAtsDialogOpen(true)} className="flex items-center gap-1.5 rounded-lg border border-border/50 px-3 py-1.5 text-xs font-medium hover:bg-muted/50 transition-colors">
            <Target className="h-3.5 w-3.5 text-green-400" /> ATS Score
          </button>
          <button onClick={() => saveResume()} disabled={saving} className="flex items-center gap-1.5 rounded-lg border border-border/50 px-3 py-1.5 text-xs font-medium hover:bg-muted/50 transition-colors">
            <Save className="h-3.5 w-3.5" /> {saving ? "Saving..." : "Save"}
          </button>
          <button onClick={exportPDF} className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
            <Download className="h-3.5 w-3.5" /> Export PDF
          </button>
        </div>
      </div>

      {/* Split pane */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-0">
        {/* Left: Form */}
        <div className="flex flex-col min-h-0">
          {/* Tabs */}
          <div className="flex gap-1 overflow-x-auto pb-2 mb-3 scrollbar-hide">
            {TABS.map((tab, i) => (
              <button
                key={tab}
                onClick={() => setActiveTab(i)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === i ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto rounded-xl border border-border/50 bg-card p-4 space-y-3">
            {activeTab === 0 && <PersonalTab data={content.personal} onChange={(p) => update((c) => ({ ...c, personal: p }))} />}
            {activeTab === 1 && <ExperienceTab data={content.experiences} onChange={(e) => update((c) => ({ ...c, experiences: e }))} />}
            {activeTab === 2 && <EducationTab data={content.education} onChange={(e) => update((c) => ({ ...c, education: e }))} />}
            {activeTab === 3 && <ProjectsTab data={content.projects} onChange={(p) => update((c) => ({ ...c, projects: p }))} />}
            {activeTab === 4 && <OpenSourceTab data={content.openSource} onChange={(o) => update((c) => ({ ...c, openSource: o }))} />}
            {activeTab === 5 && <SkillsTab data={content.skills} onChange={(s) => update((c) => ({ ...c, skills: s }))} />}
            {activeTab === 6 && <AchievementsTab data={content.achievements} onChange={(a) => update((c) => ({ ...c, achievements: a }))} />}
          </div>
        </div>

        {/* Right: Preview */}
        <div className="hidden lg:flex flex-col min-h-0">
          <p className="text-xs font-medium text-muted-foreground mb-3">Live Preview</p>
          <div className="flex-1 overflow-y-auto rounded-xl border border-border/50 bg-white text-black p-6 text-[11px] leading-relaxed font-serif">
            <ResumePreview content={content} />
          </div>
        </div>
      </div>

      {/* ATS Dialog */}
      {atsDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-2xl rounded-2xl border border-border/50 bg-card p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-bold text-lg">ATS Score Checker</h2>
                <p className="text-xs text-muted-foreground">Paste a job description for deep AI resume analysis</p>
              </div>
              <button onClick={() => setAtsDialogOpen(false)} className="rounded-lg hover:bg-muted/50 p-1.5"><X className="h-4 w-4" /></button>
            </div>

            {!atsResult ? (
              <div className="space-y-4">
                <textarea
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  placeholder="Paste the job description here..."
                  rows={8}
                  className="w-full rounded-xl border border-border/50 bg-background p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <button
                  onClick={handleATSScan}
                  disabled={scanning}
                  className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  {scanning ? "Analyzing..." : "Analyze Resume →"}
                </button>
                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border/50" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">or upload PDF</span>
                  </div>
                </div>
                <div className="rounded-xl border border-border/50 p-3 space-y-3">
                  <label className="text-xs text-muted-foreground">
                    Upload resume PDF for deep ATS extraction
                  </label>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setUploadedPdf(e.target.files?.[0] ?? null)}
                    className="w-full text-sm file:mr-3 file:rounded-lg file:border file:border-border/50 file:bg-muted/30 file:px-3 file:py-1.5 file:text-xs file:font-medium"
                  />
                  {uploadedPdf && (
                    <p className="text-xs text-muted-foreground truncate">Selected: {uploadedPdf.name}</p>
                  )}
                  <button
                    onClick={handlePDFATSScan}
                    disabled={scanning || !uploadedPdf}
                    className="w-full flex items-center justify-center gap-2 rounded-xl border border-border/50 py-2.5 text-sm font-semibold hover:bg-muted/50 disabled:opacity-50 transition-colors"
                  >
                    <FileUp className="h-4 w-4" />
                    {scanning ? "Extracting & Scanning..." : "Analyze Uploaded PDF"}
                  </button>
                </div>
              </div>
            ) : (
              <ATSResultView result={atsResult} onRescan={() => setAtsResult(null)} onExport={() => { setAtsDialogOpen(false); exportPDF() }} />
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function buildResumeText(content: ResumeContent): string {
  const { personal, experiences, education, projects, skills, achievements, openSource } = content
  const parts: string[] = []
  if (personal.name) parts.push(personal.name)
  if (personal.title) parts.push(personal.title)
  if (personal.email) parts.push(personal.email)
  if (personal.phone) parts.push(personal.phone)
  if (personal.summary) parts.push("Summary\n" + personal.summary)
  if (experiences.length) parts.push("Experience\n" + experiences.map((e) => `${e.role} at ${e.company}\n${e.description}`).join("\n"))
  if (education.length) parts.push("Education\n" + education.map((e) => `${e.degree} ${e.branch} ${e.college}`).join("\n"))
  if (projects.length) parts.push("Projects\n" + projects.map((p) => `${p.name} ${p.techStack.join(" ")} ${p.description}`).join("\n"))
  if (openSource.length) parts.push("Open Source\n" + openSource.map((o) => `${o.org} ${o.title} ${o.description}`).join("\n"))
  if (skills.length) parts.push("Skills\n" + skills.map((s) => `${s.category}: ${s.items.join(", ")}`).join("\n"))
  if (achievements.length) parts.push("Achievements\n" + achievements.map((a) => a.text).join("\n"))
  return parts.join("\n\n")
}

// Form tab components
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  )
}
const inp = "w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
const textarea = inp + " resize-none"

function PersonalTab({ data, onChange }: { data: PersonalInfo; onChange: (d: PersonalInfo) => void }) {
  const set = (k: keyof PersonalInfo) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...data, [k]: e.target.value })
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Full Name *"><input className={inp} placeholder="Rahul Sharma" value={data.name} onChange={set("name")} /></Field>
        <Field label="Job Title"><input className={inp} placeholder="Full Stack Developer" value={data.title} onChange={set("title")} /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Email *"><input className={inp} type="email" placeholder="rahul@gmail.com" value={data.email} onChange={set("email")} /></Field>
        <Field label="Phone"><input className={inp} placeholder="+91 98765 43210" value={data.phone} onChange={set("phone")} /></Field>
      </div>
      <Field label="Location"><input className={inp} placeholder="Bangalore, India" value={data.location} onChange={set("location")} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="GitHub URL"><input className={inp} placeholder="github.com/username" value={data.github} onChange={set("github")} /></Field>
        <Field label="LinkedIn URL"><input className={inp} placeholder="linkedin.com/in/username" value={data.linkedin} onChange={set("linkedin")} /></Field>
      </div>
      <Field label="Portfolio URL"><input className={inp} placeholder="devlaunch.io/u/username" value={data.portfolio} onChange={set("portfolio")} /></Field>
      <Field label="Professional Summary">
        <textarea className={textarea} rows={4} placeholder="Results-driven full-stack developer with 2+ years of experience building scalable web applications..." value={data.summary} onChange={set("summary")} />
      </Field>
    </div>
  )
}

function ExperienceTab({ data, onChange }: { data: Experience[]; onChange: (d: Experience[]) => void }) {
  const add = () => onChange([...data, { id: crypto.randomUUID(), company: "", role: "", startDate: "", endDate: "", location: "", description: "", isCurrent: false }])
  const remove = (id: string) => onChange(data.filter((e) => e.id !== id))
  const update = (id: string, field: keyof Experience, value: string | boolean) => onChange(data.map((e) => e.id === id ? { ...e, [field]: value } : e))
  return (
    <div className="space-y-4">
      {data.map((exp) => (
        <div key={exp.id} className="rounded-xl border border-border/50 p-4 space-y-3">
          <div className="flex justify-between">
            <span className="text-xs font-semibold text-primary">{exp.company || "New Experience"}</span>
            <button onClick={() => remove(exp.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Company"><input className={inp} placeholder="Google" value={exp.company} onChange={(e) => update(exp.id, "company", e.target.value)} /></Field>
            <Field label="Role"><input className={inp} placeholder="Software Engineer Intern" value={exp.role} onChange={(e) => update(exp.id, "role", e.target.value)} /></Field>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Start"><input className={inp} placeholder="Jun 2024" value={exp.startDate} onChange={(e) => update(exp.id, "startDate", e.target.value)} /></Field>
            <Field label="End"><input className={inp} placeholder="Aug 2024" value={exp.endDate} onChange={(e) => update(exp.id, "endDate", e.target.value)} disabled={exp.isCurrent} /></Field>
            <Field label="Location"><input className={inp} placeholder="Remote" value={exp.location} onChange={(e) => update(exp.id, "location", e.target.value)} /></Field>
          </div>
          <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
            <input type="checkbox" checked={exp.isCurrent} onChange={(e) => update(exp.id, "isCurrent", e.target.checked)} className="rounded" />
            Currently working here
          </label>
          <Field label="Description (one bullet per line)">
            <textarea className={textarea} rows={4} placeholder="• Built a real-time dashboard using React and WebSockets&#10;• Reduced API response time by 40% through caching" value={exp.description} onChange={(e) => update(exp.id, "description", e.target.value)} />
          </Field>
        </div>
      ))}
      <button onClick={add} className="flex items-center gap-2 w-full justify-center rounded-xl border border-dashed border-border py-3 text-sm text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors">
        <Plus className="h-4 w-4" /> Add Experience
      </button>
    </div>
  )
}

function EducationTab({ data, onChange }: { data: Education[]; onChange: (d: Education[]) => void }) {
  const add = () => onChange([...data, { id: crypto.randomUUID(), college: "", degree: "", branch: "", startYear: "", endYear: "", cgpa: "" }])
  const remove = (id: string) => onChange(data.filter((e) => e.id !== id))
  const update = (id: string, field: keyof Education, value: string) => onChange(data.map((e) => e.id === id ? { ...e, [field]: value } : e))
  return (
    <div className="space-y-4">
      {data.map((edu) => (
        <div key={edu.id} className="rounded-xl border border-border/50 p-4 space-y-3">
          <div className="flex justify-between">
            <span className="text-xs font-semibold text-primary">{edu.college || "New Education"}</span>
            <button onClick={() => remove(edu.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
          <Field label="College/University"><input className={inp} placeholder="IIT Delhi" value={edu.college} onChange={(e) => update(edu.id, "college", e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Degree"><input className={inp} placeholder="B.Tech" value={edu.degree} onChange={(e) => update(edu.id, "degree", e.target.value)} /></Field>
            <Field label="Branch"><input className={inp} placeholder="Computer Science" value={edu.branch} onChange={(e) => update(edu.id, "branch", e.target.value)} /></Field>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Start Year"><input className={inp} placeholder="2021" value={edu.startYear} onChange={(e) => update(edu.id, "startYear", e.target.value)} /></Field>
            <Field label="End Year"><input className={inp} placeholder="2025" value={edu.endYear} onChange={(e) => update(edu.id, "endYear", e.target.value)} /></Field>
            <Field label="CGPA / %"><input className={inp} placeholder="8.5" value={edu.cgpa} onChange={(e) => update(edu.id, "cgpa", e.target.value)} /></Field>
          </div>
        </div>
      ))}
      <button onClick={add} className="flex items-center gap-2 w-full justify-center rounded-xl border border-dashed border-border py-3 text-sm text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors">
        <Plus className="h-4 w-4" /> Add Education
      </button>
    </div>
  )
}

function ProjectsTab({ data, onChange }: { data: Project[]; onChange: (d: Project[]) => void }) {
  const add = () => onChange([...data, { id: crypto.randomUUID(), name: "", description: "", techStack: [], github: "", live: "", startDate: "", endDate: "" }])
  const remove = (id: string) => onChange(data.filter((p) => p.id !== id))
  const update = (id: string, field: keyof Project, value: string | string[]) => onChange(data.map((p) => p.id === id ? { ...p, [field]: value } : p))
  const addTech = (id: string, tech: string) => { const p = data.find((x) => x.id === id); if (p && tech && !p.techStack.includes(tech)) update(id, "techStack", [...p.techStack, tech]) }
  const removeTech = (id: string, tech: string) => { const p = data.find((x) => x.id === id); if (p) update(id, "techStack", p.techStack.filter((t) => t !== tech)) }
  return (
    <div className="space-y-4">
      {data.map((proj) => (
        <div key={proj.id} className="rounded-xl border border-border/50 p-4 space-y-3">
          <div className="flex justify-between">
            <span className="text-xs font-semibold text-primary">{proj.name || "New Project"}</span>
            <button onClick={() => remove(proj.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
          <Field label="Project Name"><input className={inp} placeholder="DevLaunch" value={proj.name} onChange={(e) => update(proj.id, "name", e.target.value)} /></Field>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Tech Stack</label>
            <div className="flex flex-wrap gap-1.5 mt-1.5 mb-2">
              {proj.techStack.map((t) => (
                <span key={t} className="flex items-center gap-1 text-[11px] bg-primary/10 text-primary rounded-full px-2.5 py-0.5">
                  {t}<button onClick={() => removeTech(proj.id, t)}><X className="h-2.5 w-2.5" /></button>
                </span>
              ))}
            </div>
            <input className={inp} placeholder="Type tech and press Enter" onKeyDown={(e) => { if (e.key === "Enter") { addTech(proj.id, e.currentTarget.value.trim()); e.currentTarget.value = "" } }} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="GitHub URL"><input className={inp} placeholder="github.com/..." value={proj.github} onChange={(e) => update(proj.id, "github", e.target.value)} /></Field>
            <Field label="Live URL"><input className={inp} placeholder="project.vercel.app" value={proj.live} onChange={(e) => update(proj.id, "live", e.target.value)} /></Field>
          </div>
          <Field label="Description">
            <textarea className={textarea} rows={3} placeholder="• Built with Next.js and Supabase&#10;• Serves 1000+ daily active users" value={proj.description} onChange={(e) => update(proj.id, "description", e.target.value)} />
          </Field>
        </div>
      ))}
      <button onClick={add} className="flex items-center gap-2 w-full justify-center rounded-xl border border-dashed border-border py-3 text-sm text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors">
        <Plus className="h-4 w-4" /> Add Project
      </button>
    </div>
  )
}

function OpenSourceTab({ data, onChange }: { data: OpenSource[]; onChange: (d: OpenSource[]) => void }) {
  const add = () => onChange([...data, { id: crypto.randomUUID(), org: "", title: "", link: "", description: "", status: "Open" }])
  const remove = (id: string) => onChange(data.filter((o) => o.id !== id))
  const update = (id: string, field: keyof OpenSource, value: string) => onChange(data.map((o) => o.id === id ? { ...o, [field]: value } : o))
  return (
    <div className="space-y-4">
      {data.map((os) => (
        <div key={os.id} className="rounded-xl border border-border/50 p-4 space-y-3">
          <div className="flex justify-between">
            <span className="text-xs font-semibold text-primary">{os.org || "New Contribution"}</span>
            <button onClick={() => remove(os.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Organization"><input className={inp} placeholder="React" value={os.org} onChange={(e) => update(os.id, "org", e.target.value)} /></Field>
            <Field label="Status">
              <select className={inp} value={os.status} onChange={(e) => update(os.id, "status", e.target.value)}>
                <option>Merged</option><option>Open</option>
              </select>
            </Field>
          </div>
          <Field label="PR/Issue Title"><input className={inp} placeholder="Fix: resolve memory leak in useEffect" value={os.title} onChange={(e) => update(os.id, "title", e.target.value)} /></Field>
          <Field label="Link"><input className={inp} placeholder="github.com/..." value={os.link} onChange={(e) => update(os.id, "link", e.target.value)} /></Field>
          <Field label="Description"><textarea className={textarea} rows={2} placeholder="Fixed a memory leak that caused..." value={os.description} onChange={(e) => update(os.id, "description", e.target.value)} /></Field>
        </div>
      ))}
      <button onClick={add} className="flex items-center gap-2 w-full justify-center rounded-xl border border-dashed border-border py-3 text-sm text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors">
        <Plus className="h-4 w-4" /> Add Contribution
      </button>
    </div>
  )
}

function SkillsTab({ data, onChange }: { data: Skill[]; onChange: (d: Skill[]) => void }) {
  const updateSkills = (cat: string, items: string[]) => onChange(data.map((s) => s.category === cat ? { ...s, items } : s))
  const addSkill = (cat: string, skill: string) => { const s = data.find((x) => x.category === cat); if (s && skill && !s.items.includes(skill)) updateSkills(cat, [...s.items, skill]) }
  const removeSkill = (cat: string, skill: string) => { const s = data.find((x) => x.category === cat); if (s) updateSkills(cat, s.items.filter((i) => i !== skill)) }
  return (
    <div className="space-y-5">
      {data.map((skillGroup) => (
        <div key={skillGroup.category}>
          <label className="text-xs font-semibold text-muted-foreground mb-2 block">{skillGroup.category}</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {skillGroup.items.map((item) => (
              <span key={item} className="flex items-center gap-1 text-[11px] bg-primary/10 text-primary rounded-full px-2.5 py-0.5">
                {item}
                <button onClick={() => removeSkill(skillGroup.category, item)}><X className="h-2.5 w-2.5" /></button>
              </span>
            ))}
          </div>
          <input
            className={inp}
            placeholder={`Add ${skillGroup.category.toLowerCase()} and press Enter`}
            onKeyDown={(e) => { if (e.key === "Enter") { addSkill(skillGroup.category, e.currentTarget.value.trim()); e.currentTarget.value = "" } }}
          />
        </div>
      ))}
    </div>
  )
}

function AchievementsTab({ data, onChange }: { data: Achievement[]; onChange: (d: Achievement[]) => void }) {
  const add = () => onChange([...data, { id: crypto.randomUUID(), text: "" }])
  const remove = (id: string) => onChange(data.filter((a) => a.id !== id))
  const update = (id: string, text: string) => onChange(data.map((a) => a.id === id ? { ...a, text } : a))
  return (
    <div className="space-y-3">
      {data.map((ach) => (
        <div key={ach.id} className="flex gap-2">
          <input className={inp + " flex-1"} placeholder="Won Smart India Hackathon 2024" value={ach.text} onChange={(e) => update(ach.id, e.target.value)} />
          <button onClick={() => remove(ach.id)} className="text-muted-foreground hover:text-destructive p-2"><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
      ))}
      <button onClick={add} className="flex items-center gap-2 w-full justify-center rounded-xl border border-dashed border-border py-3 text-sm text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors">
        <Plus className="h-4 w-4" /> Add Achievement
      </button>
    </div>
  )
}

// Resume Preview (live)
function ResumePreview({ content }: { content: ResumeContent }) {
  const { personal, experiences, education, projects, skills, achievements, openSource } = content
  return (
    <div className="font-serif text-black">
      {personal.name && <h1 className="text-xl font-bold text-center mb-0.5">{personal.name}</h1>}
      {personal.title && <p className="text-center text-xs mb-1 italic">{personal.title}</p>}
      <p className="text-center text-[9pt] text-gray-600 mb-2">
        {[personal.email, personal.phone, personal.location, personal.github, personal.linkedin, personal.portfolio].filter(Boolean).join(" | ")}
      </p>

      {personal.summary && (
        <>
          <SectionHeader title="Summary" />
          <p className="text-[9.5pt] mb-2">{personal.summary}</p>
        </>
      )}
      {experiences.length > 0 && (
        <>
          <SectionHeader title="Experience" />
          {experiences.map((e) => (
            <div key={e.id} className="mb-2">
              <div className="flex justify-between text-[9.5pt] font-bold">
                <span>{e.role}{e.company ? ` — ${e.company}` : ""}</span>
                <span className="font-normal text-gray-600">{e.startDate} — {e.isCurrent ? "Present" : e.endDate}</span>
              </div>
              {e.location && <p className="text-[8.5pt] text-gray-500 italic">{e.location}</p>}
              <ul className="list-disc pl-4">
                {e.description.split("\n").filter(Boolean).map((d, i) => (
                  <li key={i} className="text-[9pt]">{d.replace(/^[-•*]\s*/, "")}</li>
                ))}
              </ul>
            </div>
          ))}
        </>
      )}
      {education.length > 0 && (
        <>
          <SectionHeader title="Education" />
          {education.map((e) => (
            <div key={e.id} className="mb-1.5">
              <div className="flex justify-between text-[9.5pt] font-bold">
                <span>{e.college}</span>
                <span className="font-normal text-gray-600">{e.startYear} — {e.endYear}</span>
              </div>
              <p className="text-[9pt] text-gray-700">{e.degree}{e.branch ? `, ${e.branch}` : ""}{e.cgpa ? ` | CGPA: ${e.cgpa}` : ""}</p>
            </div>
          ))}
        </>
      )}
      {projects.length > 0 && (
        <>
          <SectionHeader title="Projects" />
          {projects.map((p) => (
            <div key={p.id} className="mb-2">
              <div className="flex justify-between text-[9.5pt] font-bold">
                <span>{p.name}{p.techStack.length > 0 ? ` | ${p.techStack.join(", ")}` : ""}</span>
                {(p.github || p.live) && <span className="text-[8pt] font-normal text-gray-600">{[p.github, p.live].filter(Boolean).join(" | ")}</span>}
              </div>
              <ul className="list-disc pl-4">
                {p.description.split("\n").filter(Boolean).map((d, i) => (
                  <li key={i} className="text-[9pt]">{d.replace(/^[-•*]\s*/, "")}</li>
                ))}
              </ul>
            </div>
          ))}
        </>
      )}
      {openSource.length > 0 && (
        <>
          <SectionHeader title="Open Source" />
          {openSource.map((o) => (
            <div key={o.id} className="mb-1.5">
              <span className="text-[9.5pt] font-bold">{o.org}</span>
              <span className="text-[9pt]"> — {o.title} </span>
              <span className={`text-[8.5pt] ${o.status === "Merged" ? "text-green-700" : "text-blue-700"}`}>[{o.status}]</span>
              {o.description && <p className="text-[9pt]">{o.description}</p>}
            </div>
          ))}
        </>
      )}
      {skills.some((s) => s.items.length > 0) && (
        <>
          <SectionHeader title="Skills" />
          <div>
            {skills.filter((s) => s.items.length > 0).map((s) => (
              <p key={s.category} className="text-[9.5pt]"><strong>{s.category}:</strong> {s.items.join(", ")}</p>
            ))}
          </div>
        </>
      )}
      {achievements.filter((a) => a.text).length > 0 && (
        <>
          <SectionHeader title="Achievements" />
          <ul className="list-disc pl-4">
            {achievements.filter((a) => a.text).map((a) => (
              <li key={a.id} className="text-[9pt]">{a.text}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="border-b border-black mt-2 mb-1">
      <h2 className="text-[10pt] font-bold uppercase tracking-wider">{title}</h2>
    </div>
  )
}

function ATSResultView({ result, onRescan, onExport }: { result: ATSResult; onRescan: () => void; onExport: () => void }) {
  const color = result.totalScore >= 80 ? "text-green-400" : result.totalScore >= 60 ? "text-amber-400" : "text-red-400"
  const strokeColor = result.totalScore >= 80 ? "#22c55e" : result.totalScore >= 60 ? "#f59e0b" : "#ef4444"
  const circumference = 2 * Math.PI * 42
  const offset = circumference - (result.totalScore / 100) * circumference

  return (
    <div className="space-y-5">
      {/* Score circle */}
      <div className="flex items-center gap-6">
        <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" className="text-border" strokeWidth="8" />
            <circle cx="50" cy="50" r="42" fill="none" stroke={strokeColor} strokeWidth="8" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s ease" }} />
          </svg>
          <div className="text-center">
            <div className={`text-3xl font-bold ${color}`}>{result.totalScore}</div>
            <div className="text-[10px] text-muted-foreground">/100</div>
          </div>
        </div>
        <div>
          <h3 className="font-bold text-lg">{result.totalScore >= 80 ? "Great ATS Score!" : result.totalScore >= 60 ? "Decent Score" : "Needs Improvement"}</h3>
          <p className="text-sm text-muted-foreground">{result.totalScore >= 80 ? "Your resume is well-optimized." : "Follow the suggestions below to improve."}</p>
        </div>
      </div>

      {/* Score bars */}
      <div className="space-y-3">
        {[
          { label: "Keyword Match", score: result.keywordScore, max: 40 },
          { label: "Format & Structure", score: result.formatScore, max: 25 },
          { label: "Section Completeness", score: result.sectionScore, max: 20 },
          { label: "Action Verbs", score: result.actionVerbScore, max: 15 },
          { label: "Impact Signals", score: result.impactScore, max: 15 },
          { label: "Readability", score: result.readabilityScore, max: 10 },
        ].map((b) => (
          <div key={b.label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">{b.label}</span>
              <span className="font-semibold">{b.score}/{b.max}</span>
            </div>
            <div className="h-2 rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${(b.score / b.max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* AI summary */}
      <div className="rounded-xl border border-border/50 bg-muted/20 p-4">
        <div className="flex items-center justify-between gap-3 mb-2">
          <p className="text-xs font-semibold text-muted-foreground">AI Fit Summary</p>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
            result.confidence === "High"
              ? "bg-green-500/10 text-green-400"
              : result.confidence === "Medium"
              ? "bg-amber-500/10 text-amber-400"
              : "bg-red-500/10 text-red-400"
          }`}>
            {result.confidence} confidence
          </span>
        </div>
        <p className="text-sm text-muted-foreground mb-3">{result.fitSummary}</p>
        <div className="text-xs text-muted-foreground">
          Keyword coverage: <span className="font-semibold text-foreground">{result.keywordCoverage}%</span>
        </div>
      </div>

      {/* Keywords */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs font-semibold text-green-400 mb-2">✓ Matched Keywords</p>
          <div className="flex flex-wrap gap-1">
            {result.matchedKeywords.slice(0, 10).map((k) => (
              <span key={k} className="text-[10px] bg-green-500/10 text-green-400 border border-green-500/20 rounded-full px-2 py-0.5">{k}</span>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-red-400 mb-2">✗ Missing Keywords</p>
          <div className="flex flex-wrap gap-1">
            {result.missingKeywords.slice(0, 10).map((k) => (
              <span key={k} className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 rounded-full px-2 py-0.5">{k}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Strengths and gaps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-3">
          <p className="text-xs font-semibold text-green-400 mb-2">Strengths</p>
          <ul className="space-y-1.5">
            {result.strengths.slice(0, 3).map((item) => (
              <li key={item} className="text-xs text-muted-foreground">- {item}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3">
          <p className="text-xs font-semibold text-red-400 mb-2">Priority Gaps</p>
          <ul className="space-y-1.5">
            {result.gaps.slice(0, 3).map((item) => (
              <li key={item} className="text-xs text-muted-foreground">- {item}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Suggestions */}
      {result.suggestions.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-2">💡 Improvement Suggestions</p>
          <ol className="space-y-2">
            {result.suggestions.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                <span className="shrink-0 text-xs font-bold text-primary mt-0.5">{i + 1}.</span>
                {s}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button onClick={onRescan} className="flex-1 rounded-xl border border-border/50 py-2.5 text-sm font-medium hover:bg-muted/50 transition-colors">
          Rescan
        </button>
        <button onClick={onExport} className="flex-1 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
          Export Resume
        </button>
      </div>
    </div>
  )
}
