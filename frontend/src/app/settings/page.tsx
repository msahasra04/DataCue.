"use client"

import { Sidebar } from "@/components/Sidebar"
import { Settings as SettingsIcon } from "lucide-react"

export default function SettingsPage() {
  return (
    <div className="flex h-screen w-full bg-bg-dark text-text-primary overflow-hidden">
      <Sidebar />
      <main className="flex-1 ml-0 md:ml-[var(--sidebar-width)] flex flex-col h-full overflow-y-auto">
        <div className="w-full max-w-3xl mx-auto px-4 sm:px-8 py-16">
          <h1 className="text-3xl font-bold mb-2">Settings</h1>
          <p className="text-text-secondary mb-8">Configure your InsightAI experience.</p>

          <div className="space-y-4">
            <div className="glass-pane p-6 rounded-xl">
              <h2 className="font-semibold mb-2">API Configuration</h2>
              <p className="text-sm text-text-secondary">
                Gemini API Key is configured server-side in <code className="bg-white/10 px-1.5 py-0.5 rounded text-xs">backend/.env</code>
              </p>
            </div>

            <div className="glass-pane p-6 rounded-xl">
              <h2 className="font-semibold mb-2">Default Dataset</h2>
              <p className="text-sm text-text-secondary">
                Currently using the built-in Sales Dataset (56 records across 4 regions, 3 categories, 12 months).
              </p>
            </div>

            <div className="glass-pane p-6 rounded-xl">
              <h2 className="font-semibold mb-2">Theme</h2>
              <p className="text-sm text-text-secondary">
                Dark Mode <span className="inline-block w-2 h-2 rounded-full bg-accent-teal ml-1"></span>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
