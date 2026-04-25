import { NextResponse } from "next/server"
import { calculateATSScore } from "@/lib/ats/scorer"

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { resumeText?: string; jobDescription?: string }
    const resumeText = body.resumeText?.trim() ?? ""
    const jobDescription = body.jobDescription?.trim() ?? ""

    if (!resumeText || !jobDescription) {
      return NextResponse.json(
        { error: "Both resumeText and jobDescription are required." },
        { status: 400 }
      )
    }

    const result = calculateATSScore(resumeText, jobDescription)
    return NextResponse.json({ ok: true, result })
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to run ATS analysis." }, { status: 500 })
  }
}
