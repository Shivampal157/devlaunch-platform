"use client"

import { useState } from "react"
import { Bot, Send, X } from "lucide-react"

type Msg = { role: "user" | "assistant"; text: string }

export function AIAssistant() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "Hi! I am the DevLaunch AI Assistant. Ask me about internships, hackathons, OSS programs, ATS, or any general question." },
  ])

  const ask = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput("")
    setMessages((prev) => [...prev, { role: "user", text }])
    setLoading(true)
    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      })
      const data = (await res.json()) as { reply?: string }
      setMessages((prev) => [...prev, { role: "assistant", text: data.reply ?? "No response." }])
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", text: "Network issue. Please retry." }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-4 z-50 w-[min(92vw,380px)] rounded-2xl border border-border/60 bg-card shadow-2xl">
          <div className="flex items-center justify-between border-b border-border/50 px-4 py-3">
            <p className="text-sm font-semibold">DevLaunch AI Assistant</p>
            <button onClick={() => setOpen(false)} className="rounded-md p-1 text-muted-foreground hover:bg-muted/50">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto space-y-3 p-4">
            {messages.map((m, i) => (
              <div key={i} className={`rounded-xl px-3 py-2 text-sm whitespace-pre-line ${m.role === "assistant" ? "bg-muted/50 text-foreground" : "bg-primary text-primary-foreground ml-6"}`}>
                {m.text}
              </div>
            ))}
            {loading && <div className="text-xs text-muted-foreground">Thinking...</div>}
          </div>
          <div className="border-t border-border/50 p-3">
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") ask()
                }}
                placeholder="Ask anything..."
                className="flex-1 rounded-lg border border-border/50 bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              <button onClick={ask} className="rounded-lg bg-primary p-2 text-primary-foreground hover:bg-primary/90">
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-lg hover:bg-primary/90"
      >
        <Bot className="h-4 w-4" />
        Ask AI
      </button>
    </>
  )
}
