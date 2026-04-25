import Link from "next/link"
import { LayoutDashboard, Briefcase, Users, PlusCircle, ArrowLeft } from "lucide-react"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      {/* Admin Sidebar */}
      <aside className="hidden lg:flex w-56 flex-col border-r border-border/50 bg-card p-4">
        <div className="mb-4">
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">Admin Panel</p>
        </div>
        <nav className="space-y-0.5">
          {[
            { href: "/admin", icon: LayoutDashboard, label: "Overview" },
            { href: "/admin/listings", icon: Briefcase, label: "Listings" },
            { href: "/admin/users", icon: Users, label: "Users" },
            { href: "/admin/content", icon: PlusCircle, label: "Add Content" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto">
          <Link href="/dashboard" className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors px-3">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to App
          </Link>
        </div>
      </aside>

      <div className="flex-1 p-6 lg:p-8">{children}</div>
    </div>
  )
}
