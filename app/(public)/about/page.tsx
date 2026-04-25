import Link from "next/link"
import { ArrowRight, Rocket, Target, ShieldCheck, Code2 } from "lucide-react"

const highlights = [
  "SDE internship and job focused platform",
  "Resume builder with deep ATS analysis",
  "Student-first workflow with free access",
  "Practical roadmap, portfolio, and opportunity tracking",
]

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14">
      <section className="rounded-2xl border border-border/50 bg-card p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-4">
          <Rocket className="h-3.5 w-3.5" />
          Founder-led Product
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
          About DevLaunch
        </h1>
        <p className="text-muted-foreground text-base leading-relaxed max-w-3xl">
          DevLaunch is built by <span className="font-semibold text-foreground">Shivam Pal</span> to help students
          crack SDE internships and full-time roles with a focused workflow: discover roles, tailor resumes, improve
          ATS performance, and present projects better in interviews.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
        <div className="rounded-xl border border-border/50 bg-card p-5">
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-4 w-4 text-primary" />
            <h2 className="font-semibold">Mission</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Make SDE preparation practical and outcome-driven by combining opportunities, resume intelligence, and
            execution tools in one place.
          </p>
        </div>
        <div className="rounded-xl border border-border/50 bg-card p-5">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <h2 className="font-semibold">Core Principle</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Student-first and free-first. Core experience stays accessible so any learner can start without friction.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-border/50 bg-card p-5 mt-6">
        <div className="flex items-center gap-2 mb-3">
          <Code2 className="h-4 w-4 text-violet-400" />
          <h2 className="font-semibold">What this project solves</h2>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {highlights.map((item) => (
            <li key={item} className="text-sm text-muted-foreground">
              - {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-border/50 bg-muted/20 p-5 mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Founder</p>
          <p className="font-semibold">Shivam Pal</p>
          <p className="text-sm text-muted-foreground">Building for students targeting SDE roles.</p>
        </div>
        <Link
          href="/resume/builder"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Explore Product
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  )
}
