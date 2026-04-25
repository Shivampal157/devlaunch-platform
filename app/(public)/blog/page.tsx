import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { BookOpen, Calendar, Eye } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Developer Blog — GSoC Guides, Internship Tips, Resume Advice | DevLaunch",
  description: "Expert articles on getting GSoC, finding developer internships, writing ATS-beating resumes, and open source contributions.",
}

// Seed blogs (shown when DB is empty)
const seedBlogs = [
  { id: "gsoc-2025-guide", title: "How to Get Selected for GSoC 2025 — Complete Guide", excerpt: "Google Summer of Code is one of the best opportunities for students. Here's your step-by-step guide to getting selected — from finding the right org to writing a winning proposal.", tags: ["GSoC", "Open Source", "Career"], created_at: "2025-01-15" },
  { id: "top-internships-india-2025", title: "Top 20 Developer Internships in India 2025", excerpt: "A curated list of the best software engineering internship programs in India — Google, Microsoft, Razorpay, Swiggy, Flipkart, and more. Includes stipends, durations, and application tips.", tags: ["Internships", "Career", "India"], created_at: "2025-01-20" },
  { id: "ats-resume-guide", title: "How to Build an ATS-Beating Resume as a Developer", excerpt: "90% of resumes are rejected by ATS software before a human sees them. Learn exactly how ATS works and how to format your resume to get past the robots.", tags: ["Resume", "ATS", "Career"], created_at: "2025-01-28" },
  { id: "best-oss-projects-beginners", title: "Best Open Source Projects for Beginners to Contribute", excerpt: "Starting with open source can be overwhelming. Here are 20 beginner-friendly repos with excellent documentation, good-first-issue tags, and helpful communities.", tags: ["Open Source", "GitHub", "Beginners"], created_at: "2025-02-05" },
  { id: "dsa-roadmap-6-months", title: "DSA Roadmap for Competitive Programmers — 6 Month Plan", excerpt: "A week-by-week study plan to master Data Structures & Algorithms from scratch. Includes LeetCode patterns, resources, and a realistic timeline to crack FAANG interviews.", tags: ["DSA", "Algorithms", "Competitive Programming"], created_at: "2025-02-10" },
]

export default async function BlogPage() {
  const supabase = await createClient()
  const { data: dbPosts } = await supabase
    .from("blogs")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false })

  const posts = dbPosts && dbPosts.length > 0 ? dbPosts : seedBlogs

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-10">
        <div className="flex items-center gap-2 text-primary text-sm font-medium mb-2">
          <BookOpen className="h-4 w-4" />
          Developer Blog
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-3">Articles for Developers</h1>
        <p className="text-muted-foreground">
          Expert guides on GSoC, internships, open source, resumes, and developer careers.
        </p>
      </div>

      <div className="space-y-5">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.id}`}
            className="group block rounded-2xl border border-border/50 bg-card p-6 card-hover"
          >
            <div className="flex flex-wrap gap-1.5 mb-3">
              {(post.tags as string[])?.slice(0, 3).map((tag: string) => (
                <span key={tag} className="text-[11px] bg-primary/10 text-primary border border-primary/20 rounded-full px-2.5 py-0.5">
                  {tag}
                </span>
              ))}
            </div>
            <h2 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
              {post.title}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              {(post as { excerpt?: string }).excerpt ?? "Read more →"}
            </p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(post.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </span>
              {(post as { views?: number }).views != null && (
                <span className="flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" />
                  {(post as { views: number }).views} views
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
