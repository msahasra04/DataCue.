"use client"

import { Database, History, LayoutDashboard, Settings } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

const NAV_ITEMS = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Upload Dataset", href: "/upload", icon: Database },
  { name: "Query History", href: "/history", icon: History },
  { name: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-[var(--sidebar-width)] hidden md:flex flex-col h-screen fixed top-0 left-0 bg-black/40 border-r border-white/5 backdrop-blur-3xl z-40">
      <div className="p-6 pb-2 border-b border-white/5">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-blue to-accent-teal flex items-center gap-2">
          DataCue
        </h1>
        <p className="text-xs text-text-secondary mt-1">Cue your data. Discover insights</p>
      </div>

      <nav className="flex-1 py-6 flex flex-col gap-2 px-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive
                  ? "bg-primary-blue/10 text-primary-blue font-medium shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] border border-primary-blue/20"
                  : "text-text-secondary hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-primary-blue" : "text-text-secondary/70"}`} />
              {item.name}
            </Link>
          )
        })}
      </nav>

      <div className="p-6 border-t border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-purple to-primary-blue flex items-center justify-center font-bold text-sm shadow-lg">
            TX
          </div>
          <div>
            <p className="text-sm font-medium">CXO User</p>
            <p className="text-xs text-text-secondary">Free Plan</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
