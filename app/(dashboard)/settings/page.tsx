"use client"

import { useState, useEffect } from "react"
import { Save } from "lucide-react"
import { GithubIcon } from "@/components/shared/icons"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@/types/database"
import { toast } from "sonner"

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null)
  const [form, setForm] = useState({ name: "", bio: "", college: "", location: "", github_url: "", linkedin_url: "", twitter_url: "", website_url: "" })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const load = async () => {
      const supabase = createClient()
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) return

      const userRes = await supabase.from("users").select("*").eq("id", authUser.id).single()

      if (userRes.data) {
        setUser(userRes.data)
        setForm({
          name: userRes.data.name ?? "",
          bio: userRes.data.bio ?? "",
          college: userRes.data.college ?? "",
          location: userRes.data.location ?? "",
          github_url: userRes.data.github_url ?? "",
          linkedin_url: userRes.data.linkedin_url ?? "",
          twitter_url: userRes.data.twitter_url ?? "",
          website_url: userRes.data.website_url ?? "",
        })
      }
    }
    load()
  }, [])

  const saveProfile = async () => {
    setSaving(true)
    try {
      const supabase = createClient()
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) return
      await supabase.from("users").update({ ...form, updated_at: new Date().toISOString() }).eq("id", authUser.id)
      toast.success("Profile updated ✓")
    } catch { toast.error("Failed to save profile") }
    finally { setSaving(false) }
  }

  const inp = "w-full rounded-xl border border-border/50 bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold mb-1">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your profile and account details</p>
      </div>

      {/* Profile Section */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-5">
        <h2 className="font-semibold text-lg">Profile</h2>

        {user && (
          <div className="flex items-center gap-4 pb-4 border-b border-border/50">
            {user.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.avatar_url} alt="" className="h-14 w-14 rounded-full" />
            ) : (
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center text-xl font-bold text-primary">
                {(user.name ?? user.email)[0]?.toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-semibold">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              {user.github_username && (
                <div className="flex items-center gap-1.5 text-xs text-green-400 mt-1">
                  <GithubIcon className="h-3.5 w-3.5" />
                  Connected: @{user.github_username}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Full Name</label>
              <input className={inp + " mt-1"} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Your name" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">College/University</label>
              <input className={inp + " mt-1"} value={form.college} onChange={(e) => setForm((f) => ({ ...f, college: e.target.value }))} placeholder="IIT Delhi" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Location</label>
            <input className={inp + " mt-1"} value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} placeholder="Bangalore, India" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Bio</label>
            <textarea className={inp + " mt-1 resize-none"} rows={3} value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} placeholder="Tell us about yourself..." />
          </div>

          <div className="pt-2 border-t border-border/50">
            <p className="text-xs font-semibold text-muted-foreground mb-3">Social Links</p>
            <div className="space-y-2.5">
              {[
                { key: "github_url", label: "GitHub URL" },
                { key: "linkedin_url", label: "LinkedIn URL" },
                { key: "twitter_url", label: "Twitter URL" },
                { key: "website_url", label: "Website URL" },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="text-xs text-muted-foreground">{label}</label>
                  <input className={inp + " mt-0.5"} value={form[key as keyof typeof form]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} placeholder={`https://${key.replace("_url", "")}.com`} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <button onClick={saveProfile} disabled={saving} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors">
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* Account section */}
      <div className="rounded-xl border border-border/50 bg-card p-6 space-y-4">
        <h2 className="font-semibold text-lg">Account</h2>
        <div>
          <p className="text-sm font-medium mb-1">Email</p>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <p className="text-xs text-muted-foreground mt-1">Your email is managed by GitHub OAuth</p>
        </div>
        <div className="pt-3 border-t border-border/50">
          <p className="text-sm font-medium text-red-400 mb-1">Danger Zone</p>
          <p className="text-xs text-muted-foreground mb-3">Deleting your account is permanent and cannot be undone.</p>
          <button className="rounded-xl border border-red-500/30 px-4 py-2 text-xs text-red-400 hover:bg-red-500/10 transition-colors">
            Delete Account
          </button>
        </div>
      </div>
    </div>
  )
}
