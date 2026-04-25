import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Eye, GitFork, Calendar } from "lucide-react"
import type { Metadata } from "next"

interface Props {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data: note } = await supabase.from("notes").select("title, content").eq("id", id).single()
  if (!note) return { title: "Note Not Found" }
  return {
    title: `${note.title} | DevLaunch Notes`,
    description: note.content?.substring(0, 150) ?? "",
  }
}

export default async function NoteViewPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: note } = await supabase
    .from("notes")
    .select("*, users(name, avatar_url, username)")
    .eq("id", id)
    .eq("is_public", true)
    .single()

  if (!note) notFound()

  // Increment views
  await supabase.from("notes").update({ views: (note.views ?? 0) + 1 }).eq("id", id)

  const author = note.users as { name: string | null; avatar_url: string | null; username: string | null } | null

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/notes" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4" />
        Back to Notes Library
      </Link>

      <div className="mb-6">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {note.tags?.map((tag: string) => (
            <span key={tag} className="text-[11px] bg-primary/10 text-primary border border-primary/20 rounded-full px-2 py-0.5">{tag}</span>
          ))}
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">{note.title}</h1>

        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            {author?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={author.avatar_url} alt="" className="h-8 w-8 rounded-full" />
            ) : (
              <div className="h-8 w-8 rounded-full bg-muted" />
            )}
            <div>
              <p className="text-sm font-medium">{author?.name ?? "Anonymous"}</p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{new Date(note.created_at).toLocaleDateString()}</span>
                <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{note.views + 1} views</span>
                <span className="flex items-center gap-1"><GitFork className="h-3 w-3" />{note.forks} forks</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border/50 bg-card p-6 sm:p-8">
        <div className="prose prose-sm sm:prose max-w-none dark:prose-invert">
          <pre className="whitespace-pre-wrap text-sm text-foreground leading-relaxed font-sans">
            {note.content}
          </pre>
        </div>
      </div>
    </div>
  )
}
