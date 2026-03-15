"use client"

import { useState } from "react"
import { Send, Sparkles } from "lucide-react"

interface PromptInputProps {
  onGenerate: (prompt: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

const SUGGESTIONS = [
  "Show monthly revenue for 2024",
  "Compare sales by region",
  "Which product category performed best last quarter?",
]

export function PromptInput({ onGenerate, isLoading, disabled = false }: PromptInputProps) {
  const [prompt, setPrompt] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (prompt.trim() && !isLoading && !disabled) {
      onGenerate(prompt)
    }
  }

  const isInputDisabled = isLoading || disabled

  return (
    <div className={`w-full max-w-4xl mx-auto flex flex-col items-center ${disabled ? "opacity-60 grayscale-[0.2]" : ""}`}>
      <form onSubmit={handleSubmit} className="w-full relative group">
        <div className={`absolute -inset-0.5 bg-gradient-to-r from-primary-blue to-primary-purple rounded-2xl blur opacity-30 ${!disabled && "group-hover:opacity-50"} transition duration-500`}></div>
        <div className="relative glass-pane rounded-2xl flex items-center p-2 shadow-2xl">
          <Sparkles className="w-6 h-6 text-primary-purple ml-4 opacity-70" />
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isInputDisabled}
            placeholder={disabled ? "Please upload a dataset first..." : "Ask your business data anything..."}
            className="w-full bg-transparent border-none text-lg text-white placeholder-gray-400 focus:ring-0 px-4 py-4 outline-none disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={isInputDisabled || !prompt.trim()}
            className="mr-2 p-3 bg-gradient-to-r from-primary-blue to-primary-purple rounded-xl text-white font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center min-w-[50px] shadow-lg shadow-primary-blue/20"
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
      {!disabled && (
        <div className="flex flex-wrap gap-2 mt-6 justify-center animate-in fade-in slide-in-from-bottom-2 duration-700 delay-300">
          {SUGGESTIONS.map((suggestion, idx) => (
            <button
              key={idx}
              onClick={() => {
                setPrompt(suggestion)
                if (!isLoading) onGenerate(suggestion)
              }}
              disabled={isInputDisabled}
              className="text-sm px-4 py-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-gray-300 transition-colors disabled:cursor-not-allowed"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
