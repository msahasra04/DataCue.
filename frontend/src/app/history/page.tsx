"use client"

import { Sidebar } from "@/components/Sidebar"
import { Clock } from "lucide-react"

export default function HistoryPage() {
  return (
    <div className="flex h-screen w-full bg-bg-dark text-text-primary overflow-hidden">
      <Sidebar />
      <main className="flex-1 ml-0 md:ml-[var(--sidebar-width)] flex flex-col h-full overflow-y-auto">
        <div className="w-full max-w-3xl mx-auto px-4 sm:px-8 py-16">
          <h1 className="text-3xl font-bold mb-2">Query History</h1>
          <p className="text-text-secondary mb-8">Your recent prompts and generated dashboards.</p>

          <div className="glass-pane p-12 rounded-2xl text-center">
            <Clock className="w-12 h-12 mx-auto mb-4 text-text-secondary opacity-50" />
            <p className="text-text-secondary">No queries yet. Go to the Dashboard and ask your first question!</p>
          </div>
        </div>
      </main>
    </div>
  )
}
