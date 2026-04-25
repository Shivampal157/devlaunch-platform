import { NextResponse } from "next/server"
import { calculateATSScore } from "@/lib/ats/scorer"

export async function POST(req: Request) {
  try {
    const form = await req.formData()
    const file = form.get("resumePdf")
    const jobDescription = String(form.get("jobDescription") ?? "").trim()

    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: "Resume PDF file is required." }, { status: 400 })
    }
    if (!jobDescription) {
      return NextResponse.json({ ok: false, error: "Job description is required." }, { status: 400 })
    }
    if (file.type !== "application/pdf") {
      return NextResponse.json({ ok: false, error: "Please upload a valid PDF file." }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const { PDFParse } = await import("pdf-parse")
    const parser = new PDFParse({ data: new Uint8Array(buffer) })
    const parsed = await parser.getText()
    await parser.destroy()
    const resumeText = parsed.text?.trim() ?? ""

    if (!resumeText) {
      return NextResponse.json({ ok: false, error: "Could not extract text from PDF." }, { status: 422 })
    }

    const result = calculateATSScore(resumeText, jobDescription)
    return NextResponse.json({ ok: true, result, extractedChars: resumeText.length })
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to analyze uploaded PDF." }, { status: 500 })
  }
}
