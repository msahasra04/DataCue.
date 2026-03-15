"use client"

import { useState, useRef } from "react"
import { Sidebar } from "@/components/Sidebar"
import { Upload, FileSpreadsheet, Check, AlertCircle } from "lucide-react"

interface SchemaCol {
  name: string;
  type: string;
}

export default function UploadPage() {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [schema, setSchema] = useState<SchemaCol[] | null>(null)
  const [rowCount, setRowCount] = useState<number | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File) => {
    if (!file.name.endsWith(".csv")) {
      setError("Only CSV files are supported.")
      return
    }
    setIsUploading(true)
    setError(null)
    setSchema(null)
    setMessage(null)

    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await fetch("http://localhost:8001/api/upload-csv", {
        method: "POST",
        body: formData
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.detail || "Upload failed")
      }
      const data = await res.json()
      setMessage(data.message)
      setSchema(data.schema)
      setRowCount(data.row_count)
    } catch (err: any) {
      setError(err.message || "Upload failed")
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  return (
    <div className="flex h-screen w-full bg-bg-dark text-text-primary overflow-hidden">
      <Sidebar />
      <main className="flex-1 ml-0 md:ml-[var(--sidebar-width)] flex flex-col h-full overflow-y-auto">
        <div className="w-full max-w-3xl mx-auto px-4 sm:px-8 py-16">
          <h1 className="text-3xl font-bold mb-2">Upload Dataset</h1>
          <p className="text-text-secondary mb-8">Upload a CSV file to make it queryable via natural language.</p>

          {/* Drop Zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`glass-pane p-12 rounded-2xl border-2 border-dashed cursor-pointer transition-all text-center ${
              isDragging ? "border-primary-blue bg-primary-blue/10" : "border-white/10 hover:border-white/20"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]) }}
            />
            <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragging ? "text-primary-blue" : "text-text-secondary"}`} />
            <p className="text-lg font-medium mb-1">
              {isUploading ? "Uploading..." : "Drop your CSV file here"}
            </p>
            <p className="text-sm text-text-secondary">or click to browse</p>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          {/* Success */}
          {message && (
            <div className="mt-6 p-4 rounded-xl bg-accent-teal/10 border border-accent-teal/20 text-accent-teal flex flex-col gap-1">
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 shrink-0" />
                <span className="font-semibold">{message}</span>
              </div>
              {rowCount !== null && (
                <p className="text-xs ml-8 opacity-80">
                  Total rows ingested: <span className="font-mono font-bold tracking-wider">{rowCount.toLocaleString()}</span>
                </p>
              )}
            </div>
          )}

          {/* Detected Schema */}
          {schema && (
            <div className="mt-8 glass-pane p-6 rounded-xl">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-primary-purple" />
                Detected Schema
              </h2>
              <div className="space-y-2">
                {schema.map((col, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/5">
                    <span className="font-mono text-sm">{col.name}</span>
                    <span className="text-xs text-text-secondary bg-white/10 px-2 py-1 rounded">{col.type}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-sm text-text-secondary">
                Go to Dashboard and ask questions about this dataset!
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
