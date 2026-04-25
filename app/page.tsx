import Link from "next/link"
import {
  Briefcase, Trophy, Code2, FileText, User,
  ArrowRight, Check, Star, Zap, Map,
  ChevronRight, Shield, Globe, TrendingUp,
  Target, Award
} from "lucide-react"

export default function HomePage() {
  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-background">
        {/* Background grid + glow */}
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary/8 rounded-full blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-24">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 text-sm text-primary mb-6 animate-fade-in">
              <Zap className="h-3.5 w-3.5" />
              <span>The #1 Platform for Developer Careers in India</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight leading-[1.1] mb-6 animate-fade-in delay-100">
              The All-in-One Platform
              <br />
              <span className="gradient-text">for Developer Careers</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 leading-relaxed animate-fade-in delay-200">
              Find internships, win hackathons, contribute to open source, build 
              your resume & portfolio — all in one place.{" "}
              <span className="text-foreground font-medium">Free forever.</span>
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10 animate-fade-in delay-300">
              <Link
                href="/resume/builder"
                className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground hover:bg-primary/90 transition-all glow-blue-sm"
              >
                Start Building Resume
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/internships"
                className="flex items-center gap-2 rounded-xl border border-border px-6 py-3.5 text-base font-medium text-muted-foreground hover:text-foreground hover:border-border/80 transition-all"
              >
                Browse Internships
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Social proof */}
            <div className="flex items-center justify-center gap-3 animate-fade-in delay-400">
              <div className="flex -space-x-2">
                {[
                  "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
                  "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya",
                  "https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul",
                  "https://api.dicebear.com/7.x/avataaars/svg?seed=Ananya",
                  "https://api.dicebear.com/7.x/avataaars/svg?seed=Karan",
                ].map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={src}
                    alt="Developer"
                    className="h-8 w-8 rounded-full border-2 border-background bg-muted"
                  />
                ))}
              </div>
              <div className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">10,000+</span> developers already launched their careers
              </div>
            </div>
          </div>

          {/* Dashboard mockup */}
          <div className="mt-16 mx-auto max-w-5xl animate-fade-in-scale delay-500">
            <div className="relative rounded-2xl border border-border/50 bg-card overflow-hidden glow-blue">
              {/* Browser chrome */}
              <div className="flex items-center gap-2 border-b border-border/50 bg-muted/30 px-4 py-3">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-500/60" />
                  <div className="h-3 w-3 rounded-full bg-yellow-500/60" />
                  <div className="h-3 w-3 rounded-full bg-green-500/60" />
                </div>
                <div className="mx-auto flex items-center gap-2 rounded-md border border-border/50 bg-background/50 px-3 py-1 text-xs text-muted-foreground">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  devlaunch.io/dashboard
                </div>
              </div>

              {/* Mock dashboard content */}
              <div className="grid grid-cols-12 gap-0 min-h-[400px]">
                {/* Sidebar */}
                <div className="col-span-2 border-r border-border/50 bg-muted/20 p-3 hidden sm:block">
                  {["Dashboard", "Resume", "Portfolio", "Settings"].map((item, i) => (
                    <div
                      key={item}
                      className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-xs mb-0.5 ${
                        i === 0 ? "bg-primary/10 text-primary" : "text-muted-foreground"
                      }`}
                    >
                      <div className={`h-1.5 w-1.5 rounded-full ${i === 0 ? "bg-primary" : "bg-muted-foreground/40"}`} />
                      {item}
                    </div>
                  ))}
                </div>

                {/* Main content */}
                <div className="col-span-12 sm:col-span-10 p-5">
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold mb-1">Good morning, Rahul 👋</h3>
                    <p className="text-xs text-muted-foreground">Your ATS score improved by 12 points this week</p>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                    {[
                      { label: "Resumes", value: "3", color: "text-blue-400" },
                      { label: "ATS Score", value: "87", color: "text-green-400" },
                      { label: "Portfolio", value: "Live", color: "text-emerald-400" },
                      { label: "Saved", value: "12", color: "text-purple-400" },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-lg border border-border/50 bg-background/50 p-2.5">
                        <div className={`text-base font-bold ${stat.color}`}>{stat.value}</div>
                        <div className="text-[10px] text-muted-foreground">{stat.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Internship cards */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Recent Internships</p>
                    {[
                      { company: "Google", role: "SWE Intern", stipend: "₹60,000/mo", tag: "New" },
                      { company: "Razorpay", role: "Backend Intern", stipend: "₹40,000/mo", tag: "Hot" },
                      { company: "Swiggy", role: "ML Intern", stipend: "₹35,000/mo", tag: "" },
                    ].map((job) => (
                      <div key={job.company} className="flex items-center gap-3 rounded-lg border border-border/50 bg-background/50 p-2.5">
                        <div className="h-7 w-7 rounded bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                          {job.company[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium">{job.company} — {job.role}</p>
                          <p className="text-[10px] text-muted-foreground">{job.stipend}</p>
                        </div>
                        {job.tag && (
                          <span className="text-[9px] font-bold bg-green-500/10 text-green-400 px-1.5 py-0.5 rounded">
                            {job.tag}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="border-y border-border/50 bg-muted/20 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {[
              { value: "10,000+", label: "Active Internships", icon: Briefcase },
              { value: "50+", label: "OSS Programs", icon: Code2 },
              { value: "500+", label: "Hackathons", icon: Trophy },
              { value: "100%", label: "Free to Start", icon: Shield },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col items-center gap-2">
                <stat.icon className="h-5 w-5 text-primary" />
                <div className="text-2xl sm:text-3xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Everything you need to launch your career
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              One platform. Every tool a developer needs to land their dream role.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature, i) => (
              <Link
                key={feature.title}
                href={feature.href}
                className={`group relative rounded-2xl border border-border/50 bg-card p-6 card-hover animate-fade-in`}
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl mb-4 ${feature.iconBg}`}>
                  <feature.icon className={`h-5 w-5 ${feature.iconColor}`} />
                </div>
                <h3 className="font-semibold text-base mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                <div className="mt-4 flex items-center gap-1 text-sm text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  Explore <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 bg-muted/10 border-y border-border/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Launch in 3 simple steps</h2>
            <p className="text-muted-foreground text-lg">From zero to hired in no time</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-10 left-1/3 right-1/3 h-0.5 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />

            {[
              {
                step: "01",
                title: "Start instantly",
                desc: "Use core tools in guest mode immediately. Login only if you want to sync your data.",
                icon: Zap,
              },
              {
                step: "02",
                title: "Build your profile",
                desc: "Create an ATS-optimized resume, build your portfolio, and track your roadmap progress.",
                icon: User,
              },
              {
                step: "03",
                title: "Get opportunities",
                desc: "Browse internships, apply to hackathons, join GSoC — everything in one place.",
                icon: TrendingUp,
              },
            ].map((item) => (
              <div key={item.step} className="relative flex flex-col items-center text-center p-6">
                <div className="relative mb-6">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10">
                    <item.icon className="h-9 w-9 text-primary" />
                  </div>
                  <div className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {item.step}
                  </div>
                </div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ATS Section */}
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* ATS Score Visual */}
            <div className="relative">
              <div className="rounded-2xl border border-border/50 bg-card p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative flex h-28 w-28 items-center justify-center">
                    <svg className="absolute inset-0" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" className="text-border" strokeWidth="8" />
                      <circle
                        cx="50" cy="50" r="42" fill="none" stroke="currentColor"
                        className="text-green-500"
                        strokeWidth="8"
                        strokeDasharray="263.9"
                        strokeDashoffset="34"
                        strokeLinecap="round"
                        transform="rotate(-90 50 50)"
                      />
                    </svg>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-400">87</div>
                      <div className="text-[10px] text-muted-foreground">/100</div>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">ATS Score</h3>
                    <p className="text-sm text-muted-foreground">Great! Small improvements needed</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {[
                    { label: "Keyword Match", score: 35, max: 40, color: "bg-blue-500" },
                    { label: "Format & Structure", score: 22, max: 25, color: "bg-green-500" },
                    { label: "Section Completeness", score: 18, max: 20, color: "bg-purple-500" },
                    { label: "Action Verbs", score: 12, max: 15, color: "bg-amber-500" },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">{item.label}</span>
                        <span className="font-medium">{item.score}/{item.max}</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted">
                        <div
                          className={`h-full rounded-full ${item.color}`}
                          style={{ width: `${(item.score / item.max) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {["React", "TypeScript", "Next.js", "REST API", "Git"].map((kw) => (
                    <span key={kw} className="text-[11px] bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded-full">
                      ✓ {kw}
                    </span>
                  ))}
                  {["Docker", "AWS"].map((kw) => (
                    <span key={kw} className="text-[11px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full">
                      ✗ {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Text */}
            <div>
              <div className="inline-flex items-center gap-2 text-primary text-sm font-medium mb-4">
                <Target className="h-4 w-4" />
                ATS Score Checker
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-5">
                Beat the ATS.<br />Get the interview.
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                90% of resumes are rejected by ATS software before a human ever sees them. 
                Our intelligent scanner analyzes your resume against job descriptions in seconds.
              </p>
              <div className="space-y-3 mb-8">
                {[
                  "Keyword matching against job description",
                  "Resume format & structure analysis",
                  "Section completeness check",
                  "Action verb optimization",
                  "Personalized improvement suggestions",
                  "Re-scan after edits to track progress",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3 text-sm">
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <Check className="h-3 w-3 text-primary" />
                    </div>
                    {item}
                  </div>
                ))}
              </div>
              <Link
                href="/resume/builder"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all"
              >
                Check Your ATS Score
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-muted/10 border-y border-border/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">Loved by developers</h2>
            <div className="flex items-center justify-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" />
              ))}
              <span className="ml-2 text-sm text-muted-foreground">4.9/5 from 2,000+ reviews</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {testimonials.map((t) => (
              <div key={t.name} className="rounded-2xl border border-border/50 bg-card p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-5">&quot;{t.quote}&quot;</p>
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${t.name}`}
                    alt={t.name}
                    className="h-10 w-10 rounded-full bg-muted"
                  />
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.college}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Free Access */}
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Free for students</h2>
            <p className="text-muted-foreground text-lg">No payment wall. Build, analyze and apply today.</p>
          </div>

          <div className="rounded-2xl border border-border/50 bg-card p-8">
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
              {freePlan.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm">
                  <Check className="h-4 w-4 text-primary shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href="/resume/builder"
              className="block text-center rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all"
            >
              Start Free Now →
            </Link>
            <p className="text-center text-xs text-muted-foreground mt-3">Login optional for quick usage</p>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-muted/10 border-t border-border/50">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-6">
            <Award className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to launch your dev career?
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Join 10,000+ developers who are already finding internships, 
            winning hackathons, and building portfolios on DevLaunch.
          </p>
          <Link
            href="/resume/builder"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-4 text-base font-semibold text-primary-foreground hover:bg-primary/90 transition-all glow-blue"
          >
            Open Resume Builder Free
            <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="mt-4 text-xs text-muted-foreground">
            No credit card required • Login optional • Free forever
          </p>

          <div className="mt-8 rounded-xl border border-border/50 bg-card px-5 py-4 text-left">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Founder Note</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              DevLaunch is founded by <span className="font-semibold text-foreground">Shivam Pal</span> to help students
              get SDE internships and jobs through practical resume, ATS, and project-building workflows.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

const features = [
  {
    title: "Internship Listings",
    description: "Discover 10,000+ developer internships at top companies. Filter by role, location, stipend and apply directly.",
    icon: Briefcase,
    href: "/internships",
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-400",
  },
  {
    title: "OSS Programs",
    description: "GSoC, LFX, Outreachy, MLH and 50+ other open source programs. Timeline, stipend and tips to get selected.",
    icon: Code2,
    href: "/oss-programs",
    iconBg: "bg-green-500/10",
    iconColor: "text-green-400",
  },
  {
    title: "Hackathons Board",
    description: "500+ upcoming hackathons in one place. Online, offline, hybrid. Find teammates, track deadlines.",
    icon: Trophy,
    href: "/hackathons",
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-400",
  },
  {
    title: "Resume Builder + ATS",
    description: "Build professional resumes with our ATS scanner. Know your score before you apply. Beat the bots.",
    icon: FileText,
    href: "/resume/builder",
    iconBg: "bg-purple-500/10",
    iconColor: "text-purple-400",
  },
  {
    title: "Portfolio Builder",
    description: "Get a free public portfolio at devlaunch.io/u/you. Import GitHub repos. Share with recruiters.",
    icon: Globe,
    href: "/portfolio",
    iconBg: "bg-cyan-500/10",
    iconColor: "text-cyan-400",
  },
  {
    title: "Roadmaps & Notes",
    description: "Structured learning paths for DSA, Web Dev, DevOps and more. Create and share notes with the community.",
    icon: Map,
    href: "/roadmaps",
    iconBg: "bg-rose-500/10",
    iconColor: "text-rose-400",
  },
]

const testimonials = [
  {
    name: "Priya Sharma",
    college: "BITS Pilani, CSE 2024",
    quote:
      "DevLaunch helped me land my GSoC 2025 project with Google. The OSS Programs guide is incredible — it has timelines, tips, and real advice that I couldn't find anywhere else.",
  },
  {
    name: "Rahul Verma",
    college: "NIT Trichy, IT 2025",
    quote:
      "My ATS score went from 42 to 89 in one session with DevLaunch's resume builder. Got 3 interview calls the next week from companies I'd been getting rejected from for months.",
  },
  {
    name: "Ananya Patel",
    college: "VIT Vellore, CSE 2024",
    quote:
      "Finally a platform that understands developers. Having internships, hackathons, portfolio, and roadmaps in one place saves so much time. The portfolio page looks amazing!",
  },
]

const freePlan = [
  "Unlimited internship browsing",
  "All hackathons & OSS programs",
  "2 resume exports per month",
  "Basic ATS score checker",
  "3 portfolio projects",
  "Community notes library",
  "All roadmaps & progress tracking",
  "All developer tools",
]

