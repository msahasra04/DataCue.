"use client"

import { useState } from "react"
import { Sidebar } from "@/components/Sidebar"
import { PromptInput } from "@/components/PromptInput"
import { DashboardGrid } from "@/components/DashboardGrid"
import { DashboardResponse } from "@/types"

interface BackendResponse {
  charts: DashboardResponse[];
  clarification?: string;
}

export default function Home() {
  const [isLoading, setIsLoading] = useState(false)
  const [charts, setCharts] = useState<DashboardResponse[]>([])
  const [clarification, setClarification] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [queryHistory, setQueryHistory] = useState<string[]>([])

  const handleGenerate = async (prompt: string) => {
    setIsLoading(true)
    setError(null)
    setClarification(null)
    setCharts([])

    try {
      const response = await fetch("http://localhost:8000/api/generate-dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Failed to generate dashboard")
      }

      const backendData: BackendResponse = await response.json()

      if (backendData.clarification) {
        setClarification(backendData.clarification)
      } else {
        setCharts(backendData.charts || [])
        setQueryHistory(prev => [prompt, ...prev.slice(0, 9)])
      }

    } catch (err: any) {
      console.error(err)
      setError(err.message || "Analysis failed. Make sure your Python backend is running on port 8000.")
    } finally {
      setIsLoading(false)
    }
  }

  const hasResults = charts.length > 0 || clarification || error

  return (
    <div className="flex h-screen w-full bg-bg-dark text-text-primary overflow-hidden">
      <Sidebar />

      <main className="flex-1 ml-0 md:ml-[var(--sidebar-width)] flex flex-col h-full overflow-y-auto w-full relative">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-12 pb-32 flex-1 flex flex-col transition-all duration-500 ease-in-out">

          {/* Hero / Header area */}
          <div className={`transition-all duration-700 ease-in-out ${hasResults ? "pt-4" : "flex-1 flex flex-col justify-center"}`}>
            {!hasResults && (
              <div className="text-center mb-10 space-y-4">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight pb-2 bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-white/40">
                  Ask your data anything.
                </h1>
                <p className="text-lg text-text-secondary max-w-2xl mx-auto">
                  Generate insights, visualize trends, and build interactive dashboards instantly using natural language.
                </p>
              </div>
            )}

            <div className="w-full max-w-4xl mx-auto">
              <PromptInput onGenerate={handleGenerate} isLoading={isLoading} />
            </div>
          </div>

          {/* Clarification Message */}
          {clarification && (
            <div className="mt-8 p-5 rounded-xl glass-pane border-primary-purple/30 max-w-3xl mx-auto animate-in fade-in">
              <div className="flex items-start gap-3">
                <span className="text-2xl">🤔</span>
                <div>
                  <p className="text-sm font-medium text-primary-purple mb-1">Need more details</p>
                  <p className="text-text-primary">{clarification}</p>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mt-8 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-center animate-in fade-in max-w-3xl mx-auto">
              {error}
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="w-full max-w-5xl mx-auto mt-12 space-y-4">
              <div className="h-20 bg-white/5 rounded-xl border border-white/5 animate-pulse"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="h-64 bg-white/5 rounded-xl border border-white/5 animate-pulse relative overflow-hidden">
                  <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
                </div>
                <div className="h-64 bg-white/5 rounded-xl border border-white/5 animate-pulse relative overflow-hidden">
                  <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent" style={{animationDelay: '0.3s'}}></div>
                </div>
              </div>
              <div className="text-center text-sm text-text-secondary mt-8 animate-pulse">
                ✨ Analyzing prompt &amp; querying database...
              </div>
            </div>
          )}

          {/* Results Area – Multiple Charts */}
          {!isLoading && charts.length > 0 && (
            <div className="w-full mt-8 space-y-6">
              {charts.map((chart, idx) => (
                <DashboardGrid key={idx} data={chart} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
