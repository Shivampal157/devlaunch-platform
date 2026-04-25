import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

type ParsedItem = {
  title: string
  link: string
  description: string
  publishedAt: string | null
}

const FEEDS = [
  "https://news.google.com/rss/search?q=software+engineer+internship+india",
  "https://news.google.com/rss/search?q=sde+intern+hiring",
  "https://news.google.com/rss/search?q=upcoming+hackathon+registration",
  "https://news.google.com/rss/search?q=google+summer+of+code+applications",
  "https://news.google.com/rss/search?q=outreachy+applications+open",
  "https://news.google.com/rss/search?q=lfx+mentorship+applications",
]

const INTERNSHIP_HINTS = ["intern", "internship", "sde", "software engineer", "hiring"]
const HACKATHON_HINTS = ["hackathon", "buildathon", "coding challenge", "solution challenge"]
const OSS_HINTS = ["gsoc", "google summer of code", "outreachy", "lfx", "mlh fellowship", "season of docs", "open source program"]

const TRUSTED_DOMAINS = [
  "careers.google.com",
  "amazon.jobs",
  "careers.microsoft.com",
  "jobs.ashbyhq.com",
  "greenhouse.io",
  "lever.co",
  "myworkdayjobs.com",
  "devfolio.co",
  "devpost.com",
  "unstop.com",
  "hack2skill.com",
  "mlh.io",
  "outreachy.org",
  "lfx.linuxfoundation.org",
  "summerofcode.withgoogle.com",
  "developers.google.com",
  "github.com",
]

const OFFICIAL_OSS_PROGRAMS = [
  {
    name: "Google Summer of Code",
    short_name: "GSoC",
    org_name: "Google",
    website: "https://summerofcode.withgoogle.com",
    apply_url: "https://summerofcode.withgoogle.com",
    difficulty: "intermediate" as const,
    description: "Global open source mentorship program for student developers.",
    tags: ["Open Source", "Mentorship", "Global"],
  },
  {
    name: "LFX Mentorship",
    short_name: "LFX",
    org_name: "Linux Foundation",
    website: "https://lfx.linuxfoundation.org/tools/mentorship/",
    apply_url: "https://lfx.linuxfoundation.org/tools/mentorship/",
    difficulty: "intermediate" as const,
    description: "Paid open source mentorship opportunities from Linux Foundation projects.",
    tags: ["Linux", "Open Source", "Mentorship"],
  },
  {
    name: "Outreachy",
    short_name: "Outreachy",
    org_name: "Outreachy",
    website: "https://www.outreachy.org",
    apply_url: "https://www.outreachy.org",
    difficulty: "beginner" as const,
    description: "Inclusive paid internships in open source and open science projects.",
    tags: ["Open Source", "Beginner Friendly", "Internship"],
  },
]

const OFFICIAL_INTERNSHIPS = [
  {
    company: "Google",
    role: "Software Engineering Intern",
    location: "India",
    is_remote: false,
    apply_url: "https://careers.google.com/jobs/results/",
    tags: ["SDE", "Backend", "Systems"],
    source: "official-seed",
  },
  {
    company: "Microsoft",
    role: "Software Engineering Intern",
    location: "India",
    is_remote: false,
    apply_url: "https://jobs.careers.microsoft.com/global/en/search",
    tags: ["SDE", "Cloud", "Full Stack"],
    source: "official-seed",
  },
  {
    company: "Amazon",
    role: "Software Development Engineer Intern",
    location: "India",
    is_remote: false,
    apply_url: "https://www.amazon.jobs/en/teams/internships-for-students",
    tags: ["SDE", "Distributed Systems", "Java"],
    source: "official-seed",
  },
]

const OFFICIAL_HACKATHONS = [
  {
    name: "Smart India Hackathon",
    organizer: "Government of India",
    mode: "hybrid" as const,
    location: "India",
    register_url: "https://www.sih.gov.in/",
    domain_tags: ["Innovation", "Product", "Engineering"],
  },
  {
    name: "Google Solution Challenge",
    organizer: "Google Developer Student Clubs",
    mode: "online" as const,
    location: "Global",
    register_url: "https://developers.google.com/community/gdsc-solution-challenge",
    domain_tags: ["AI", "Cloud", "Mobile"],
  },
  {
    name: "MLH Global Hack Week",
    organizer: "Major League Hacking",
    mode: "online" as const,
    location: "Global",
    register_url: "https://mlh.io/seasons/2026/events",
    domain_tags: ["Web", "Open Source", "AI"],
  },
]

let lastRunAt = 0
const MIN_GAP_MS = 1000 * 60 * 30

function textFromTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "i"))
  return match?.[1]?.trim() ?? ""
}

function stripXml(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim()
}

function parseFeed(xml: string): ParsedItem[] {
  const items = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? []
  return items.slice(0, 10).map((item) => ({
    title: stripXml(textFromTag(item, "title")),
    link: stripXml(textFromTag(item, "link")),
    description: stripXml(textFromTag(item, "description")),
    publishedAt: textFromTag(item, "pubDate") || null,
  }))
}

function hasHint(text: string, hints: string[]) {
  const value = text.toLowerCase()
  return hints.some((hint) => value.includes(hint))
}

function isTrustedLink(link: string): boolean {
  try {
    const host = new URL(link).hostname.replace(/^www\./, "")
    return TRUSTED_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`))
  } catch {
    return false
  }
}

function deriveCompany(title: string): string {
  const parts = title.split(/[-|:]/).map((p) => p.trim()).filter(Boolean)
  return parts[0]?.slice(0, 80) || "Unknown Company"
}

function deriveRole(title: string): string {
  const lower = title.toLowerCase()
  if (lower.includes("backend")) return "Backend Engineer Intern"
  if (lower.includes("frontend")) return "Frontend Engineer Intern"
  if (lower.includes("full stack")) return "Full Stack Engineer Intern"
  if (lower.includes("sde")) return "SDE Intern"
  return "Software Engineer Intern"
}

async function scanAndIngest() {
  const supabase = createAdminClient()
  let insertedInternships = 0
  let insertedHackathons = 0
  let insertedOSSPrograms = 0
  let scannedItems = 0

  // Seed official internships once if missing
  for (const internship of OFFICIAL_INTERNSHIPS) {
    const { data: existing } = await supabase
      .from("internships")
      .select("id")
      .eq("apply_url", internship.apply_url)
      .maybeSingle()
    if (!existing) {
      const { error } = await supabase.from("internships").insert({
        company: internship.company,
        role: internship.role,
        location: internship.location,
        is_remote: internship.is_remote,
        apply_url: internship.apply_url,
        tags: internship.tags,
        description: `${internship.company} official careers internship listing.`,
        requirements: ["Data Structures", "Problem Solving", "CS Fundamentals"],
        is_verified: true,
        is_active: true,
        source: internship.source,
      })
      if (!error) insertedInternships += 1
    }
  }

  // Seed official hackathons once if missing
  for (const hackathon of OFFICIAL_HACKATHONS) {
    const { data: existing } = await supabase
      .from("hackathons")
      .select("id")
      .eq("register_url", hackathon.register_url)
      .maybeSingle()
    if (!existing) {
      const { error } = await supabase.from("hackathons").insert({
        name: hackathon.name,
        organizer: hackathon.organizer,
        mode: hackathon.mode,
        location: hackathon.location,
        register_url: hackathon.register_url,
        description: `${hackathon.name} official registration listing.`,
        domain_tags: hackathon.domain_tags,
        is_featured: true,
        is_active: true,
      })
      if (!error) insertedHackathons += 1
    }
  }

  // Seed official OSS programs once if missing
  for (const program of OFFICIAL_OSS_PROGRAMS) {
    const { data: existing } = await supabase
      .from("oss_programs")
      .select("id")
      .eq("apply_url", program.apply_url)
      .maybeSingle()
    if (!existing) {
      const { error } = await supabase.from("oss_programs").insert({
        name: program.name,
        short_name: program.short_name,
        org_name: program.org_name,
        website: program.website,
        apply_url: program.apply_url,
        year: new Date().getFullYear(),
        difficulty: program.difficulty,
        description: program.description,
        tags: program.tags,
        is_accepting: true,
      })
      if (!error) insertedOSSPrograms += 1
    }
  }

  for (const url of FEEDS) {
    const res = await fetch(url, { cache: "no-store" })
    if (!res.ok) continue
    const xml = await res.text()
    const items = parseFeed(xml)
    scannedItems += items.length

    for (const item of items) {
      const combined = `${item.title} ${item.description}`.toLowerCase()
      const isHackathon = hasHint(combined, HACKATHON_HINTS)
      const isInternship = hasHint(combined, INTERNSHIP_HINTS)
      const isOSSProgram = hasHint(combined, OSS_HINTS)
      const trusted = isTrustedLink(item.link)

      if ((!isHackathon && !isInternship && !isOSSProgram) || !trusted) continue

      if (isInternship) {
        const { data: existing } = await supabase
          .from("internships")
          .select("id")
          .eq("apply_url", item.link)
          .maybeSingle()

        if (!existing) {
          const { error } = await supabase.from("internships").insert({
            company: deriveCompany(item.title),
            role: deriveRole(item.title),
            location: "India",
            is_remote: combined.includes("remote"),
            apply_url: item.link,
            tags: ["SDE", "Auto-Detected", "AI"],
            description: item.description || item.title,
            requirements: ["Problem Solving", "Data Structures"],
            is_verified: false,
            is_active: true,
            source: "ai-auto-scan",
            created_at: item.publishedAt ? new Date(item.publishedAt).toISOString() : new Date().toISOString(),
          })
          if (!error) insertedInternships += 1
        }
      }

      if (isHackathon) {
        const { data: existing } = await supabase
          .from("hackathons")
          .select("id")
          .eq("register_url", item.link)
          .maybeSingle()

        if (!existing) {
          const { error } = await supabase.from("hackathons").insert({
            name: item.title.slice(0, 140),
            organizer: "Auto-detected source",
            mode: combined.includes("offline") ? "offline" : combined.includes("hybrid") ? "hybrid" : "online",
            location: "India",
            prize_pool: null,
            register_url: item.link,
            description: item.description || item.title,
            domain_tags: ["Hackathon", "Auto-Detected", "AI"],
            is_featured: false,
            is_active: true,
            created_at: item.publishedAt ? new Date(item.publishedAt).toISOString() : new Date().toISOString(),
          })
          if (!error) insertedHackathons += 1
        }
      }

      if (isOSSProgram) {
        const { data: existing } = await supabase
          .from("oss_programs")
          .select("id")
          .eq("apply_url", item.link)
          .maybeSingle()

        if (!existing) {
          const lowered = `${item.title} ${item.description}`.toLowerCase()
          const { error } = await supabase.from("oss_programs").insert({
            name: item.title.slice(0, 140),
            short_name: item.title.includes("GSoC")
              ? "GSoC"
              : item.title.includes("Outreachy")
              ? "Outreachy"
              : item.title.includes("LFX")
              ? "LFX"
              : null,
            org_name: "Official source",
            website: item.link,
            year: new Date().getFullYear(),
            difficulty: lowered.includes("beginner") ? "beginner" : lowered.includes("advanced") ? "advanced" : "intermediate",
            description: item.description || item.title,
            apply_url: item.link,
            tags: ["Open Source", "Auto-Detected", "Verified Source"],
            is_accepting: true,
          })
          if (!error) insertedOSSPrograms += 1
        }
      }
    }
  }

  return { scannedItems, insertedInternships, insertedHackathons, insertedOSSPrograms }
}

export async function GET() {
  const now = Date.now()
  if (now - lastRunAt < MIN_GAP_MS) {
    return NextResponse.json({
      ok: true,
      skipped: true,
      reason: "scan throttled",
      nextRunInMinutes: Math.ceil((MIN_GAP_MS - (now - lastRunAt)) / 60000),
    })
  }
  lastRunAt = now

  try {
    const result = await scanAndIngest()
    return NextResponse.json({ ok: true, ...result })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ ok: false, error: message }, { status: 500 })
  }
}

export async function POST() {
  return GET()
}
