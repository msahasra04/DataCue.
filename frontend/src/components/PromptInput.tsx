"use client"

import { useState } from "react"
import { Send, Sparkles } from "lucide-react"

interface PromptInputProps {
  onGenerate: (prompt: string) => void;
  isLoading: boolean;
}

const SUGGESTIONS = [
  "Show monthly revenue for 2024",
  "Compare sales by region",
  "Which product category performed best last quarter?",
]

export function PromptInput({ onGenerate, isLoading }: PromptInputProps) {
  const [prompt, setPrompt] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (prompt.trim() && !isLoading) {
      onGenerate(prompt)
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center">
      <form onSubmit={handleSubmit} className="w-full relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-primary-blue to-primary-purple rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-500"></div>
        <div className="relative glass-pane rounded-2xl flex items-center p-2 shadow-2xl">
          <Sparkles className="w-6 h-6 text-primary-purple ml-4 opacity-70" />
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isLoading}
            placeholder="Ask your business data anything..."
            className="w-full bg-transparent border-none text-lg text-white placeholder-gray-400 focus:ring-0 px-4 py-4 outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="mr-2 p-3 bg-gradient-to-r from-primary-blue to-primary-purple rounded-xl text-white font-medium hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center min-w-[50px] shadow-lg shadow-primary-blue/20"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
      </form>
      
      {/* Suggestions */}
      <div className="flex flex-wrap gap-2 mt-6 justify-center">
        {SUGGESTIONS.map((suggestion, idx) => (
          <button
            key={idx}
            onClick={() => {
              setPrompt(suggestion)
              if (!isLoading) onGenerate(suggestion)
            }}
            disabled={isLoading}
            className="text-sm px-4 py-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-gray-300 transition-colors"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  )
}
