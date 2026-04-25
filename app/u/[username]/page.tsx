import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Globe, ExternalLink, Star, Rocket } from "lucide-react"
import { GithubIcon, LinkedinIcon } from "@/components/shared/icons"
import type { Metadata } from "next"

interface Props {
  params: Promise<{ username: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params
  const supabase = await createClient()
  const { data: portfolio } = await supabase.from("portfolios").select("headline, bio, user_id").eq("username", username).single()
  if (!portfolio) return { title: "Portfolio Not Found" }

  const { data: user } = await supabase.from("users").select("name, avatar_url").eq("id", portfolio.user_id ?? "").single()

  return {
    title: `${user?.name ?? username} — Developer Portfolio | DevLaunch`,
    description: portfolio.bio ?? portfolio.headline ?? `${username}'s developer portfolio on DevLaunch`,
    openGraph: {
      type: "profile",
      title: `${user?.name ?? username} — Developer Portfolio`,
      description: portfolio.bio ?? portfolio.headline ?? "",
      images: user?.avatar_url ? [{ url: user.avatar_url }] : [],
    },
  }
}

interface Project {
  id: string; name: string; description: string; techStack: string[]
  github: string; live: string; imageUrl?: string; stars?: number
}

export default async function PublicPortfolioPage({ params }: Props) {
  const { username } = await params
  const supabase = await createClient()

  const { data: portfolio } = await supabase
    .from("portfolios")
    .select("*, users(name, email, avatar_url, github_username)")
    .eq("username", username)
    .eq("is_published", true)
    .single()

  if (!portfolio) notFound()

  // Increment views
  await supabase.from("portfolios").update({ views: (portfolio.views ?? 0) + 1 }).eq("id", portfolio.id)

  const user = portfolio.users as { name: string | null; email: string; avatar_url: string | null; github_username: string | null } | null
  const projects = (portfolio.projects ?? []) as Project[]
  const skills = portfolio.skills ?? []
  const socialLinks = (portfolio.social_links ?? {}) as { github?: string; linkedin?: string; twitter?: string; website?: string }

  const isDark = portfolio.theme !== "light"
  const isHacker = portfolio.theme === "hacker"
  const bgColor = portfolio.theme === "light" ? "bg-white" : portfolio.theme === "hacker" ? "bg-black" : "bg-zinc-950"
  const textColor = portfolio.theme === "hacker" ? "text-green-400" : portfolio.theme === "light" ? "text-gray-900" : "text-white"
  const mutedColor = portfolio.theme === "hacker" ? "text-green-600" : portfolio.theme === "light" ? "text-gray-500" : "text-zinc-400"
  const cardBg = portfolio.theme === "light" ? "bg-gray-50 border-gray-200" : portfolio.theme === "hacker" ? "bg-zinc-950 border-green-900" : "bg-zinc-900 border-zinc-800"

  return (
    <div className={`min-h-screen ${bgColor} ${textColor} ${isHacker ? "font-mono" : ""}`}>
      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 py-16 sm:py-24">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {user?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatar_url}
              alt={user.name ?? username}
              className={`h-24 w-24 sm:h-32 sm:w-32 rounded-full border-4 ${isDark ? "border-zinc-800" : "border-gray-200"}`}
            />
          ) : (
            <div className={`h-24 w-24 sm:h-32 sm:w-32 rounded-full flex items-center justify-center text-3xl font-bold ${isDark ? "bg-zinc-800" : "bg-gray-100"}`}>
              {(user?.name ?? username)[0]?.toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-1">
              {isHacker && <span className={mutedColor}>$ </span>}
              {user?.name ?? username}
            </h1>
            {portfolio.headline && (
              <p className={`text-lg mb-3 ${mutedColor}`}>{portfolio.headline}</p>
            )}
            {portfolio.bio && (
              <p className={`text-sm leading-relaxed max-w-lg mb-4 ${mutedColor}`}>{portfolio.bio}</p>
            )}
            <div className="flex items-center gap-3">
              {socialLinks.github && (
                <a href={socialLinks.github.startsWith("http") ? socialLinks.github : `https://github.com/${socialLinks.github}`} target="_blank" rel="noopener noreferrer" className={`hover:opacity-70 transition-opacity`}>
                  <GithubIcon className="h-5 w-5" />
                </a>
              )}
              {socialLinks.linkedin && (
                <a href={socialLinks.linkedin.startsWith("http") ? socialLinks.linkedin : `https://linkedin.com/in/${socialLinks.linkedin}`} target="_blank" rel="noopener noreferrer">
                  <LinkedinIcon className="h-5 w-5" />
                </a>
              )}
              {socialLinks.twitter && (
                <a href={socialLinks.twitter.startsWith("http") ? socialLinks.twitter : `https://x.com/${socialLinks.twitter}`} target="_blank" rel="noopener noreferrer">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.259 5.629L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/></svg>
                </a>
              )}
              {socialLinks.website && (
                <a href={socialLinks.website} target="_blank" rel="noopener noreferrer">
                  <Globe className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Skills */}
      {skills.length > 0 && (
        <section className={`border-t ${isDark ? "border-zinc-800" : "border-gray-200"} py-12`}>
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-sm font-semibold uppercase tracking-widest mb-5 opacity-50">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill: string) => (
                <span key={skill} className={`rounded-full border px-3 py-1 text-sm ${cardBg}`}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section className={`border-t ${isDark ? "border-zinc-800" : "border-gray-200"} py-12`}>
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-sm font-semibold uppercase tracking-widest mb-8 opacity-50">Projects</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {projects.map((project) => (
                <div key={project.id} className={`rounded-2xl border p-5 ${cardBg}`}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-base">{project.name}</h3>
                    {project.stars != null && project.stars > 0 && (
                      <span className="flex items-center gap-1 text-xs opacity-60">
                        <Star className="h-3 w-3" />{project.stars}
                      </span>
                    )}
                  </div>
                  <p className={`text-sm mb-3 leading-relaxed ${mutedColor}`}>{project.description}</p>
                  {project.techStack?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {project.techStack.map((tech: string) => (
                        <span key={tech} className={`text-[10px] rounded px-1.5 py-0.5 ${isDark ? "bg-zinc-800 text-zinc-300" : "bg-gray-100 text-gray-700"}`}>
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-3">
                    {project.github && (
                      <a href={project.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs opacity-60 hover:opacity-100 transition-opacity">
                        <GithubIcon className="h-3.5 w-3.5" /> GitHub
                      </a>
                    )}
                    {project.live && (
                      <a href={project.live} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs opacity-60 hover:opacity-100 transition-opacity">
                        <ExternalLink className="h-3.5 w-3.5" /> Live
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className={`border-t ${isDark ? "border-zinc-800" : "border-gray-200"} py-8 mt-8`}>
        <div className="max-w-4xl mx-auto px-4 flex items-center justify-between gap-4">
          <p className={`text-xs ${mutedColor}`}>
            {portfolio.views ? `${portfolio.views} profile views` : ""}
          </p>
          <a
            href="/"
            className={`flex items-center gap-1.5 text-xs ${mutedColor} hover:opacity-80 transition-opacity`}
          >
            <Rocket className="h-3.5 w-3.5" />
            Built with DevLaunch 🚀
          </a>
        </div>
      </footer>
    </div>
  )
}
