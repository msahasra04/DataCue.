"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "@/components/Sidebar"
import { PromptInput } from "@/components/PromptInput"
import { DashboardGrid } from "@/components/DashboardGrid"
import { DashboardResponse } from "@/types"
import { Database, ArrowRight, AlertCircle, BarChart3 } from "lucide-react"
import Link from "next/link"

interface TableSchema {
  table_name: string;
  sql: string;
  row_count: number;
  columns: string[];
}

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
  const [schemaData, setSchemaData] = useState<TableSchema[] | null>(null) // null = checking, [] = no tables, [...] = tables found

  useEffect(() => {
    const checkSchema = async () => {
      try {
        const response = await fetch("http://localhost:8001/api/schema")
        if (response.ok) {
          const data = await response.json()
          if (data.schema === "NO_TABLES_FOUND") {
            setSchemaData([])
          } else {
            setSchemaData(data.schema)
          }
        } else {
          setSchemaData([])
        }
      } catch (err) {
        console.error("Failed to fetch schema:", err)
        setSchemaData([])
      }
    }
    checkSchema()
  }, [])

  const handleGenerate = async (prompt: string) => {
    setIsLoading(true)
    setError(null)
    setClarification(null)
    setCharts([])

    try {
      const response = await fetch("http://localhost:8001/api/generate-dashboard", {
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
      setError(err.message || "Analysis failed. Make sure your Python backend is running on port 8001.")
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
              <div className="text-center mb-10 space-y-4 animate-in fade-in slide-in-from-top-4 duration-1000">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight pb-2 bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-white/40">
                  Your data. Questions in. Insights out.
                </h1>
                <p className="text-lg text-text-secondary max-w-2xl mx-auto">
                  Generate insights, visualize trends, and build interactive dashboards instantly using natural language.
                </p>
              </div>
            )}

            <div className={`w-full max-w-4xl mx-auto ${schemaData && schemaData.length === 0 ? "opacity-50 pointer-events-none" : ""}`}>
              <PromptInput 
                onGenerate={handleGenerate} 
                isLoading={isLoading} 
                disabled={!schemaData || schemaData.length === 0}
              />
              {schemaData && schemaData.length === 0 && (
                <p className="text-center text-sm text-text-secondary mt-3">
                  ⚠️ Querying is disabled. Please upload a dataset first.
                </p>
              )}
            </div>

            {/* No Data Warning / CTA */}
            {schemaData && schemaData.length === 0 && !hasResults && (
              <div className="mt-12 max-w-2xl mx-auto animate-in fade-in zoom-in-95 duration-500">
                <div className="glass-pane p-8 rounded-2xl border-primary-blue/20 bg-primary-blue/5 text-center relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <BarChart3 size={120} />
                  </div>
                  
                  <div className="relative z-10">
                    <div className="w-16 h-16 bg-primary-blue/20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Database className="w-8 h-8 text-primary-blue" />
                    </div>
                    <h2 className="text-2xl font-semibold mb-3">No dataset detected</h2>
                    <p className="text-text-secondary mb-8 max-w-md mx-auto">
                      To start generating insights, you first need to upload a CSV dataset. 
                      Once uploaded, you can ask questions in natural language.
                    </p>
                    <Link 
                      href="/upload" 
                      className="inline-flex items-center gap-2 px-6 py-3 bg-primary-blue hover:bg-primary-blue/90 text-white rounded-xl font-medium transition-all hover:gap-3 group"
                    >
                      Upload your first CSV
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Dataset Analysis Summary */}
            {schemaData && schemaData.length > 0 && !hasResults && !isLoading && (
              <div className="mt-12 w-full max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Database className="w-5 h-5 text-accent-teal" />
                    Active Dataset Analysis
                  </h2>
                  <Link href="/upload" className="text-sm text-primary-blue hover:underline">Upload another dataset</Link>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.isArray(schemaData) && schemaData.map((table, idx) => (
                    <div key={idx} className="glass-pane p-6 rounded-2xl border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-colors relative overflow-hidden">
                      <div className="absolute -right-4 -top-4 opacity-5">
                        <BarChart3 size={100} />
                      </div>
                      <div className="relative z-10">
                        <p className="text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">Dataset Name</p>
                        <p className="text-lg font-semibold mb-4 truncate" title={table.table_name}>{table.table_name}</p>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-text-secondary mb-1">Row Count</p>
                            <p className="text-2xl font-mono font-bold text-accent-teal">{table.row_count.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-xs text-text-secondary mb-1">Columns</p>
                            <p className="text-2xl font-mono font-bold text-primary-purple">{table.columns.length}</p>
                          </div>
                        </div>
                        
                        <div className="mt-5 pt-4 border-t border-white/5">
                          <p className="text-xs text-text-secondary mb-2">Available Columns</p>
                          <div className="flex flex-wrap gap-1.5">
                            {table.columns.slice(0, 5).map((col, cIdx) => (
                              <span key={cIdx} className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-mono border border-white/5">
                                {col}
                              </span>
                            ))}
                            {table.columns.length > 5 && (
                              <span className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] text-text-secondary">
                                +{table.columns.length - 5} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Loading Indicator for Data Check */}
            {schemaData === null && !hasResults && (
              <div className="mt-12 text-center text-text-secondary animate-pulse flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/20 border-t-white/60 rounded-full animate-spin"></span>
                Verifying data connection...
              </div>
            )}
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
            <div className="mt-8 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-center animate-in fade-in max-w-3xl mx-auto flex items-center justify-center gap-2">
              <AlertCircle size={18} />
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
