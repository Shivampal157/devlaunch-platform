import Link from "next/link"
import { Rocket } from "lucide-react"
import { GithubIcon, LinkedinIcon, XIcon } from "@/components/shared/icons"

const footerLinks = {
  Platform: [
    { label: "Internships", href: "/internships" },
    { label: "Hackathons", href: "/hackathons" },
    { label: "OSS Programs", href: "/oss-programs" },
    { label: "Developer Tools", href: "/tools" },
  ],
  Resources: [
    { label: "Roadmaps", href: "/roadmaps" },
    { label: "Notes Library", href: "/notes" },
    { label: "Blog", href: "/blog" },
    { label: "Resume Builder", href: "/resume/builder" },
  ],
  Company: [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ],
}

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          {/* Brand */}
          <div className="col-span-2 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Rocket className="h-4 w-4 text-primary-foreground" />
              </div>
              <span>Dev<span className="text-primary">Launch</span></span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
              Launch your dev career. The all-in-one platform for internships, 
              hackathons, open source, resumes, and portfolios.
            </p>
            <div className="flex items-center gap-3 mt-4">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <GithubIcon className="h-5 w-5" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="X (Twitter)"
              >
                <XIcon className="h-5 w-5" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <LinkedinIcon className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="font-semibold text-sm mb-4">{category}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            © 2025 DevLaunch. Built for developers, by developers.
          </p>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Made with ❤️ in India 🇮🇳</p>
            <p className="text-xs text-muted-foreground">
              Founder: <span className="text-foreground font-medium">Shivam Pal</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
