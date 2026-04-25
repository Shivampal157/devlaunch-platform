import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { BookOpen, Eye, GitFork, Search } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Developer Notes Library | DSA, Web Dev, ML Notes — DevLaunch",
  description: "Browse and fork community-created notes on DSA, Web Development, Machine Learning, System Design and more.",
}

export default async function NotesPage() {
  const supabase = await createClient()
  const { data: notes } = await supabase
    .from("notes")
    .select("*, users(name, avatar_url)")
    .eq("is_public", true)
    .order("views", { ascending: false })
    .limit(30)

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-primary text-sm font-medium mb-2">
          <BookOpen className="h-4 w-4" />
          Notes Library
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">Community Notes</h1>
            <p className="text-muted-foreground">{notes?.length ?? 0} public notes. Fork, learn, contribute.</p>
          </div>
          <Link href="/dashboard" className="shrink-0 flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
            Create Note →
          </Link>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input type="text" placeholder="Search notes..." className="w-full rounded-xl border border-border/50 bg-card pl-9 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
      </div>

      {/* Notes grid */}
      {notes && notes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {notes.map((note) => {
            const author = note.users as { name: string | null; avatar_url: string | null } | null
            return (
              <Link key={note.id} href={`/notes/${note.id}`} className="group rounded-2xl border border-border/50 bg-card p-5 card-hover">
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {note.tags?.slice(0, 3).map((tag: string) => (
                    <span key={tag} className="text-[11px] bg-primary/10 text-primary border border-primary/20 rounded-full px-2 py-0.5">{tag}</span>
                  ))}
                  {note.subject && (
                    <span className="text-[11px] bg-muted/50 text-muted-foreground border border-border/50 rounded-full px-2 py-0.5">{note.subject}</span>
                  )}
                </div>
                <h3 className="font-semibold text-base mb-2 group-hover:text-primary transition-colors line-clamp-2">{note.title}</h3>
                {note.content && (
                  <p className="text-xs text-muted-foreground line-clamp-3 mb-4 leading-relaxed">
                    {note.content.substring(0, 150)}...
                  </p>
                )}
                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                  <div className="flex items-center gap-2">
                    {author?.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={author.avatar_url} alt="" className="h-5 w-5 rounded-full" />
                    ) : (
                      <div className="h-5 w-5 rounded-full bg-muted" />
                    )}
                    <span className="text-xs text-muted-foreground">{author?.name ?? "Anonymous"}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{note.views}</span>
                    <span className="flex items-center gap-1"><GitFork className="h-3 w-3" />{note.forks}</span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No notes yet</h3>
          <p className="text-sm text-muted-foreground">Be the first to share your notes with the community!</p>
        </div>
      )}
    </div>
  )
}
