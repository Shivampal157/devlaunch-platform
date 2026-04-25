import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

function normalize(text: string): string {
  return text.toLowerCase().trim()
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { message?: string }
    const message = normalize(body.message ?? "")
    if (!message) return NextResponse.json({ reply: "Please type your question and I will help." })

    const supabase = createAdminClient()
    const [internshipsRes, hackathonsRes, ossRes] = await Promise.all([
      supabase.from("internships").select("company, role, location, apply_url, tags, created_at").eq("is_active", true).order("created_at", { ascending: false }).limit(30),
      supabase.from("hackathons").select("name, organizer, register_url, deadline, domain_tags, created_at").eq("is_active", true).order("created_at", { ascending: false }).limit(30),
      supabase.from("oss_programs").select("name, apply_url, is_accepting, tags, year").order("created_at", { ascending: false }).limit(20),
    ])

    const internships = internshipsRes.data ?? []
    const hackathons = hackathonsRes.data ?? []
    const programs = ossRes.data ?? []

    if (message.includes("internship") || message.includes("job") || message.includes("sde")) {
      const matches = internships.filter((i) => `${i.company} ${i.role} ${i.location} ${(i.tags ?? []).join(" ")}`.toLowerCase().includes("sde") || `${i.company} ${i.role}`.toLowerCase().includes(message.split(" ")[0] ?? ""))
      const top = (matches.length > 0 ? matches : internships).slice(0, 5)
      if (top.length === 0) {
        return NextResponse.json({ reply: "No verified internships are available yet. The auto scanner is still syncing; please retry in a few minutes." })
      }
      const lines = top.map((i) => `- ${i.company}: ${i.role} (${i.location ?? "Location N/A"})\n  Apply: ${i.apply_url}`)
      return NextResponse.json({ reply: `Here are recent SDE-focused internships:\n${lines.join("\n")}` })
    }

    if (message.includes("hackathon")) {
      const top = hackathons.slice(0, 5)
      if (top.length === 0) {
        return NextResponse.json({ reply: "No verified hackathons are available yet. The auto scanner will refresh shortly." })
      }
      const lines = top.map((h) => `- ${h.name}${h.organizer ? ` by ${h.organizer}` : ""}\n  Register: ${h.register_url ?? "Link N/A"}`)
      return NextResponse.json({ reply: `Here are the latest hackathons:\n${lines.join("\n")}` })
    }

    if (message.includes("open source") || message.includes("gsoc") || message.includes("outreachy") || message.includes("lfx")) {
      const top = programs.filter((p) => p.is_accepting).slice(0, 5)
      if (top.length === 0) {
        return NextResponse.json({ reply: "No accepting OSS programs are detected yet. The scanner is running on schedule and will update soon." })
      }
      const lines = top.map((p) => `- ${p.name}${p.year ? ` (${p.year})` : ""}\n  Official: ${p.apply_url ?? "N/A"}`)
      return NextResponse.json({ reply: `These OSS programs are currently useful:\n${lines.join("\n")}` })
    }

    if (["hi", "hello", "hey", "how are you"].some((greet) => message === greet || message.startsWith(`${greet} `))) {
      return NextResponse.json({
        reply:
          "I am doing great, thanks for asking. I can help you with internships, hackathons, open-source programs, ATS resume improvement, and interview preparation.",
      })
    }

    return NextResponse.json({
      reply:
        "I can help with internships, hackathons, OSS programs, ATS optimization, and SDE interview prep. Ask something specific and I will give a focused answer with actionable steps.",
    })
  } catch {
    return NextResponse.json({ reply: "Assistant is temporarily busy. Please retry in 10-15 seconds." }, { status: 500 })
  }
}
