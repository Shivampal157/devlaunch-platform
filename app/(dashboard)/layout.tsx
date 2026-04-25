"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import {
  LayoutDashboard, FileText, User, Settings,
  Menu, ChevronRight, BookOpen, Rocket
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { User as DbUser } from "@/types/database"

const sidebarLinks = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/resume/builder", icon: FileText, label: "Resume Builder" },
  { href: "/portfolio", icon: User, label: "Portfolio" },
  { href: "/notes", icon: BookOpen, label: "My Notes" },
  { href: "/settings", icon: Settings, label: "Settings" },
]

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [user, setUser] = useState<DbUser | null>(null)

  useEffect(() => {
    const supabase = createClient()
    const getUser = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) return
      const { data } = await supabase
        .from("users")
        .select("*")
        .eq("id", authUser.id)
        .single()
      if (data) setUser(data)
    }
    getUser()
  }, [])

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64 flex-col border-r border-border/50 bg-card transition-transform duration-200 lg:sticky lg:flex lg:translate-x-0 ${
          sidebarOpen ? "flex translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full p-4">
          {/* Nav links */}
          <nav className="flex-1 space-y-0.5">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-3">
              Navigation
            </p>
            {sidebarLinks.map((link) => {
              const isActive =
                pathname === link.href || pathname.startsWith(link.href + "/")
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <link.icon className="h-4 w-4 shrink-0" />
                  {link.label}
                  {isActive && (
                    <ChevronRight className="ml-auto h-3.5 w-3.5" />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* User info at bottom */}
          {user ? (
            <div className="border-t border-border/50 pt-4">
              <div className="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-2.5">
                {user.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatar_url}
                    alt={user.name ?? ""}
                    className="h-8 w-8 rounded-full"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                    {(user.name ?? user.email)?.[0]?.toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">
                    {user.name ?? "User"}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user.plan === "admin" ? "Admin" : "Free access"}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="border-t border-border/50 pt-4">
              <div className="rounded-lg border border-border/50 bg-muted/30 px-3 py-2.5 text-xs text-muted-foreground">
                Guest mode active. You can build and analyze resumes without login.
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Mobile header */}
        <div className="flex items-center gap-3 border-b border-border/50 bg-background px-4 py-3 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border/50"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-1.5">
            <Rocket className="h-4 w-4 text-primary" />
            <span className="font-semibold text-sm">DevLaunch</span>
          </div>
        </div>

        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  )
}
