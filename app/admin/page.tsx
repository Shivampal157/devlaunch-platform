import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Users, Briefcase, Trophy, TrendingUp, Code2, DollarSign } from "lucide-react"

export default async function AdminPage() {
  const supabase = await createClient()

  const [usersRes, internshipsRes, hackathonsRes, ossRes, proUsersRes] = await Promise.all([
    supabase.from("users").select("id, created_at", { count: "exact" }),
    supabase.from("internships").select("id", { count: "exact" }).eq("is_active", true),
    supabase.from("hackathons").select("id", { count: "exact" }).eq("is_active", true),
    supabase.from("oss_programs").select("id", { count: "exact" }),
    supabase.from("users").select("id", { count: "exact" }).eq("plan", "pro"),
  ])

  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const { count: newUsersThisWeek } = await supabase
    .from("users")
    .select("id", { count: "exact" })
    .gte("created_at", oneWeekAgo)

  const { data: recentUsers } = await supabase
    .from("users")
    .select("id, name, email, plan, created_at, avatar_url")
    .order("created_at", { ascending: false })
    .limit(10)

  const stats = [
    { label: "Total Users", value: usersRes.count ?? 0, icon: Users, color: "text-blue-400", bg: "bg-blue-500/10" },
    { label: "New This Week", value: newUsersThisWeek ?? 0, icon: TrendingUp, color: "text-green-400", bg: "bg-green-500/10" },
    { label: "Active Internships", value: internshipsRes.count ?? 0, icon: Briefcase, color: "text-purple-400", bg: "bg-purple-500/10" },
    { label: "Active Hackathons", value: hackathonsRes.count ?? 0, icon: Trophy, color: "text-amber-400", bg: "bg-amber-500/10" },
    { label: "OSS Programs", value: ossRes.count ?? 0, icon: Code2, color: "text-cyan-400", bg: "bg-cyan-500/10" },
    { label: "Pro Subscribers", value: proUsersRes.count ?? 0, icon: DollarSign, color: "text-yellow-400", bg: "bg-yellow-500/10" },
  ]

  const estimatedRevenue = (proUsersRes.count ?? 0) * 49

  return (
    <div className="max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold mb-1">Admin Dashboard</h1>
        <p className="text-muted-foreground text-sm">Platform overview and management</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-border/50 bg-card p-4">
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg mb-3 ${s.bg}`}>
              <s.icon className={`h-4.5 w-4.5 ${s.color}`} />
            </div>
            <div className="text-2xl font-bold">{s.value.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Revenue */}
      <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-green-400">Estimated Monthly Revenue</p>
            <p className="text-3xl font-bold mt-1">₹{estimatedRevenue.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">{proUsersRes.count ?? 0} pro subscribers × ₹49/month</p>
          </div>
          <DollarSign className="h-12 w-12 text-green-500/30" />
        </div>
      </div>

      {/* Admin Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { href: "/admin/listings", icon: Briefcase, title: "Manage Listings", desc: "Add, edit, delete internships, hackathons, OSS programs" },
          { href: "/admin/users", icon: Users, title: "Manage Users", desc: "View users, change plans, moderate accounts" },
          { href: "/admin/content", icon: Code2, title: "Add Content", desc: "Add new internships, hackathons, OSS programs" },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="rounded-xl border border-border/50 bg-card p-5 hover:border-primary/30 transition-all group">
            <item.icon className="h-6 w-6 text-primary mb-3" />
            <h3 className="font-semibold mb-1">{item.title}</h3>
            <p className="text-xs text-muted-foreground">{item.desc}</p>
          </Link>
        ))}
      </div>

      {/* Recent Users */}
      <div className="rounded-xl border border-border/50 bg-card p-5">
        <h2 className="font-semibold mb-4">Recent Signups</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50">
                <th className="text-left text-xs font-medium text-muted-foreground pb-2">User</th>
                <th className="text-left text-xs font-medium text-muted-foreground pb-2">Email</th>
                <th className="text-left text-xs font-medium text-muted-foreground pb-2">Plan</th>
                <th className="text-left text-xs font-medium text-muted-foreground pb-2">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {recentUsers?.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5">
                    <div className="flex items-center gap-2">
                      {u.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={u.avatar_url} alt="" className="h-6 w-6 rounded-full" />
                      ) : (
                        <div className="h-6 w-6 rounded-full bg-primary/10" />
                      )}
                      <span className="font-medium">{u.name ?? "—"}</span>
                    </div>
                  </td>
                  <td className="py-2.5 text-muted-foreground text-xs">{u.email}</td>
                  <td className="py-2.5">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${u.plan === "pro" ? "bg-amber-500/10 text-amber-400" : u.plan === "admin" ? "bg-red-500/10 text-red-400" : "bg-muted text-muted-foreground"}`}>
                      {u.plan}
                    </span>
                  </td>
                  <td className="py-2.5 text-muted-foreground text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
