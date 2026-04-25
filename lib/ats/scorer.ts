const STOPWORDS = new Set([
  "the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could",
  "should", "may", "might", "shall", "can", "need", "dare", "ought",
  "used", "to", "of", "in", "for", "on", "with", "at", "by", "from",
  "as", "or", "and", "but", "not", "no", "nor", "so", "yet", "both",
  "either", "neither", "this", "that", "these", "those", "i", "me",
  "my", "we", "our", "you", "your", "he", "she", "it", "they", "them",
  "their", "what", "which", "who", "whom", "when", "where", "why", "how",
  "all", "any", "each", "every", "few", "more", "most", "other", "some",
  "such", "than", "too", "very", "just", "than", "also", "well", "get",
  "use", "new", "work", "make", "good", "know", "take", "into", "year",
  "your", "there", "they", "about", "make", "been", "also", "back",
  "after", "would", "only", "come", "its", "over", "then", "many",
  "even", "here", "through", "those", "same", "under", "between",
])

const ACTION_VERBS = new Set([
  "built", "developed", "designed", "created", "implemented", "deployed",
  "optimized", "improved", "increased", "reduced", "led", "managed",
  "architected", "engineered", "integrated", "automated", "launched",
  "delivered", "achieved", "contributed", "collaborated", "maintained",
  "resolved", "migrated", "refactored", "scaled", "monitored", "configured",
  "established", "coordinated", "accelerated", "analyzed", "built",
  "calculated", "championed", "coached", "coded", "compiled", "computed",
  "conducted", "constructed", "converted", "crafted", "debugged",
  "documented", "drove", "enhanced", "executed", "expanded", "facilitated",
  "fixed", "generated", "guided", "handled", "identified", "initiated",
  "introduced", "investigated", "managed", "mentored", "modernized",
  "negotiated", "organized", "oversaw", "owned", "piloted", "planned",
  "prioritized", "produced", "programmed", "proposed", "published",
  "redesigned", "researched", "reviewed", "shipped", "simplified",
  "solved", "spearheaded", "streamlined", "supported", "tested",
  "trained", "transformed", "upgraded", "utilized", "validated", "wrote",
])

export interface ATSResult {
  totalScore: number
  keywordScore: number
  formatScore: number
  sectionScore: number
  actionVerbScore: number
  impactScore: number
  readabilityScore: number
  keywordCoverage: number
  confidence: "High" | "Medium" | "Low"
  fitSummary: string
  strengths: string[]
  gaps: string[]
  matchedKeywords: string[]
  missingKeywords: string[]
  suggestions: string[]
}

function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9#+.\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
}

function normalizeText(text: string): string {
  return text.toLowerCase()
}

export function calculateATSScore(resumeText: string, jobDescription: string): ATSResult {
  const resumeNorm = normalizeText(resumeText)
  const jdKeywords = [...new Set(extractKeywords(jobDescription))]

  // 1. Keyword Match Score (40 points)
  const matchedKeywords: string[] = []
  const missingKeywords: string[] = []

  for (const kw of jdKeywords) {
    if (resumeNorm.includes(kw)) {
      matchedKeywords.push(kw)
    } else {
      missingKeywords.push(kw)
    }
  }

  const keywordScore = jdKeywords.length > 0
    ? Math.min(40, Math.round((matchedKeywords.length / jdKeywords.length) * 40))
    : 20
  const keywordCoverage = jdKeywords.length > 0
    ? Math.round((matchedKeywords.length / jdKeywords.length) * 100)
    : 50

  // 2. Format Score (25 points)
  let formatScore = 0
  const wordCount = resumeText.trim().split(/\s+/).length

  if (wordCount >= 300 && wordCount <= 800) formatScore += 10
  else if (wordCount >= 200 && wordCount <= 1000) formatScore += 5

  const lines = resumeText.split("\n").map((l) => l.trim()).filter(Boolean)
  const uniqueLines = new Set(lines)
  if (uniqueLines.size >= lines.length * 0.95) formatScore += 5

  if (/[\w.-]+@[\w.-]+\.\w+/.test(resumeText)) formatScore += 5
  if (/(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(resumeText)) formatScore += 5

  // 3. Section Completeness (20 points)
  let sectionScore = 0
  const sections = [
    { terms: ["experience", "work history", "employment"], points: 4 },
    { terms: ["education", "academic", "degree", "university", "college"], points: 4 },
    { terms: ["skills", "technical skills", "technologies", "tech stack"], points: 4 },
    { terms: ["projects", "portfolio", "side projects"], points: 4 },
    { terms: ["summary", "objective", "profile", "about me", "about"], points: 4 },
  ]

  for (const section of sections) {
    if (section.terms.some((t) => resumeNorm.includes(t))) {
      sectionScore += section.points
    }
  }

  // 4. Action Verb Score (15 points)
  const bulletLines = resumeText.split("\n").filter((line) => {
    const trimmed = line.trim()
    return trimmed.startsWith("•") || trimmed.startsWith("-") || trimmed.startsWith("*")
  })

  let actionVerbCount = 0
  for (const line of bulletLines) {
    const firstWord = line.trim().replace(/^[•\-*]\s*/, "").split(/\s+/)[0]?.toLowerCase() ?? ""
    if (ACTION_VERBS.has(firstWord)) {
      actionVerbCount++
    }
  }
  const actionVerbScore = Math.min(15, actionVerbCount * 2)

  // 5. Impact score (15 points) — looks for numbers and measurable outcomes.
  const bulletContent = bulletLines.join(" ")
  const numericMatches = bulletContent.match(/\b\d+(\.\d+)?%?\b/g) ?? []
  const impactVerbMatches = bulletContent.match(/\b(increased|reduced|improved|grew|saved|cut|boosted|scaled|accelerated|optimized)\b/gi) ?? []
  const impactSignal = Math.min(1, (numericMatches.length * 0.6 + impactVerbMatches.length * 0.4) / 6)
  const impactScore = Math.round(impactSignal * 15)

  // 6. Readability score (10 points) — penalize very long lines and weak structure.
  const avgLineLength = lines.length
    ? Math.round(lines.reduce((acc, line) => acc + line.length, 0) / lines.length)
    : 0
  const punctuationDensity = resumeText.length > 0
    ? ((resumeText.match(/[.,;:]/g) ?? []).length / resumeText.length) * 100
    : 0
  let readabilityScore = 0
  if (avgLineLength >= 35 && avgLineLength <= 110) readabilityScore += 4
  else if (avgLineLength >= 20 && avgLineLength <= 150) readabilityScore += 2
  if (bulletLines.length >= 6) readabilityScore += 3
  else if (bulletLines.length >= 3) readabilityScore += 1
  if (punctuationDensity >= 1.2 && punctuationDensity <= 4.5) readabilityScore += 3

  const totalScore = keywordScore + formatScore + sectionScore + actionVerbScore + impactScore + readabilityScore

  // Generate suggestions
  const suggestions = generateSuggestions({
    keywordScore,
    formatScore,
    sectionScore,
    actionVerbScore,
    wordCount,
    matchedKeywords,
    missingKeywords: missingKeywords.slice(0, 10),
    hasEmail: /[\w.-]+@[\w.-]+\.\w+/.test(resumeText),
    hasPhone: /(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(resumeText),
    actionVerbCount,
    bulletLines: bulletLines.length,
    impactScore,
    readabilityScore,
    keywordCoverage,
  })

  const strengths: string[] = []
  const gaps: string[] = []

  if (keywordCoverage >= 75) strengths.push("Strong keyword alignment with the job description.")
  else gaps.push("Keyword alignment is moderate; include more role-specific terms.")

  if (sectionScore >= 16) strengths.push("Core ATS sections are present and structured.")
  else gaps.push("Section coverage is incomplete; add missing sections clearly.")

  if (impactScore >= 10) strengths.push("Experience bullets include measurable impact.")
  else gaps.push("Bullets need stronger outcomes and quantified results.")

  if (readabilityScore >= 7) strengths.push("Resume readability and scannability are ATS-friendly.")
  else gaps.push("Improve readability with concise bullets and balanced line length.")

  const confidence: ATSResult["confidence"] =
    totalScore >= 85 && keywordCoverage >= 70 ? "High" :
    totalScore >= 65 ? "Medium" :
    "Low"

  const fitSummary =
    confidence === "High"
      ? "Your resume is strongly aligned for this role. Focus on final tailoring before applying."
      : confidence === "Medium"
      ? "Your resume has a solid base, but targeted edits can materially improve interview chances."
      : "Your resume needs deeper tailoring before applying to improve ATS pass probability."

  return {
    totalScore: Math.min(100, totalScore),
    keywordScore,
    formatScore,
    sectionScore,
    actionVerbScore,
    impactScore,
    readabilityScore,
    keywordCoverage,
    confidence,
    fitSummary,
    strengths,
    gaps,
    matchedKeywords: matchedKeywords.slice(0, 20),
    missingKeywords: missingKeywords.slice(0, 10),
    suggestions,
  }
}

interface SuggestionContext {
  keywordScore: number
  formatScore: number
  sectionScore: number
  actionVerbScore: number
  wordCount: number
  matchedKeywords: string[]
  missingKeywords: string[]
  hasEmail: boolean
  hasPhone: boolean
  actionVerbCount: number
  bulletLines: number
  impactScore: number
  readabilityScore: number
  keywordCoverage: number
}

function generateSuggestions(ctx: SuggestionContext): string[] {
  const suggestions: string[] = []

  if (ctx.keywordScore < 30) {
    suggestions.push(
      `Add more keywords from the job description. Missing: ${ctx.missingKeywords.slice(0, 5).join(", ")}`
    )
  }
  if (!ctx.hasEmail) {
    suggestions.push("Add your email address to the resume — it's missing!")
  }
  if (!ctx.hasPhone) {
    suggestions.push("Add your phone number — recruiters need a way to contact you quickly.")
  }
  if (ctx.wordCount < 300) {
    suggestions.push(
      `Your resume is too short (${ctx.wordCount} words). Aim for 300-700 words for optimal ATS scoring.`
    )
  }
  if (ctx.wordCount > 800) {
    suggestions.push(
      `Your resume is too long (${ctx.wordCount} words). Trim to 300-700 words — ATS systems prefer concise resumes.`
    )
  }
  if (ctx.sectionScore < 16) {
    suggestions.push(
      "Add missing sections. A strong resume needs: Summary, Experience, Education, Skills, and Projects."
    )
  }
  if (ctx.actionVerbCount < 5) {
    suggestions.push(
      "Start more bullet points with action verbs like: Built, Developed, Optimized, Led, Implemented, Delivered."
    )
  }
  if (ctx.bulletLines < 5) {
    suggestions.push(
      "Use bullet points for your experience descriptions. ATS systems parse bullets better than paragraphs."
    )
  }
  if (ctx.missingKeywords.length > 5) {
    suggestions.push(
      `Mirror the job description language. Add these keywords naturally: ${ctx.missingKeywords.slice(0, 3).join(", ")}.`
    )
  }
  if (ctx.keywordScore >= 35) {
    suggestions.push("Excellent keyword match! Tailor each resume to the specific job description for best results.")
  }
  if (ctx.impactScore < 7) {
    suggestions.push("Add measurable impact in bullets (numbers, %, time saved, revenue or scale metrics).")
  }
  if (ctx.readabilityScore < 6) {
    suggestions.push("Improve readability: keep bullets crisp, avoid dense paragraphs, and use consistent punctuation.")
  }
  if (ctx.keywordCoverage < 60) {
    suggestions.push("Target at least 60-70% keyword coverage by naturally mirroring required skills from the JD.")
  }

  return suggestions.slice(0, 7)
}
