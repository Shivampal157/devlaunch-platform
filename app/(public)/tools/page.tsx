"use client"

import { useState } from "react"
import { Code2, FileJson, Lock, Globe, Search, Clock, Palette, Key, Hash, RefreshCw, AlignJustify, ShieldCheck, Copy, Check } from "lucide-react"

const toolsList = [
  { id: "json-formatter", name: "JSON Formatter", desc: "Format, validate, and beautify JSON", icon: FileJson, category: "Format" },
  { id: "base64", name: "Base64 Encoder/Decoder", desc: "Encode/decode text to/from Base64", icon: Lock, category: "Encode" },
  { id: "url-encoder", name: "URL Encoder/Decoder", desc: "Encode/decode URLs and query strings", icon: Globe, category: "Encode" },
  { id: "regex-tester", name: "Regex Tester", desc: "Test regular expressions in real-time", icon: Search, category: "Dev" },
  { id: "markdown-preview", name: "Markdown Previewer", desc: "Write and preview Markdown live", icon: AlignJustify, category: "Format" },
  { id: "jwt-decoder", name: "JWT Decoder", desc: "Decode and inspect JWT tokens", icon: Key, category: "Security" },
  { id: "timestamp", name: "Timestamp Converter", desc: "Convert between Unix timestamps and dates", icon: Clock, category: "Convert" },
  { id: "color-picker", name: "Color Picker", desc: "Convert between HEX, RGB, HSL colors", icon: Palette, category: "Design" },
  { id: "uuid", name: "UUID Generator", desc: "Generate random UUIDs (v4)", icon: Hash, category: "Generate" },
  { id: "password", name: "Password Generator", desc: "Generate secure random passwords", icon: ShieldCheck, category: "Security" },
  { id: "word-counter", name: "Word Counter", desc: "Count words, characters, lines", icon: Code2, category: "Text" },
  { id: "diff-checker", name: "Diff Checker", desc: "Compare two texts side-by-side", icon: RefreshCw, category: "Dev" },
]

export default function ToolsPage() {
  const [activeTool, setActiveTool] = useState<string | null>(null)

  const tool = activeTool ? toolsList.find((t) => t.id === activeTool) : null

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-primary text-sm font-medium mb-2">
          <Code2 className="h-4 w-4" />
          Developer Tools
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">Developer Utilities</h1>
        <p className="text-muted-foreground">Free, fast, browser-only tools. No data leaves your device.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tool list */}
        <div className="space-y-2">
          {toolsList.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTool(t.id === activeTool ? null : t.id)}
              className={`w-full flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${
                activeTool === t.id
                  ? "border-primary/50 bg-primary/10"
                  : "border-border/50 bg-card hover:border-primary/30"
              }`}
            >
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${activeTool === t.id ? "bg-primary/20" : "bg-muted/50"}`}>
                <t.icon className={`h-4 w-4 ${activeTool === t.id ? "text-primary" : "text-muted-foreground"}`} />
              </div>
              <div>
                <p className={`text-sm font-medium ${activeTool === t.id ? "text-primary" : ""}`}>{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Active tool */}
        <div className="lg:col-span-2">
          {activeTool === null && (
            <div className="flex flex-col items-center justify-center h-full rounded-2xl border border-dashed border-border/50 py-20 text-center">
              <Code2 className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="font-medium mb-1">Select a tool to get started</p>
              <p className="text-sm text-muted-foreground">All tools run in your browser — no server needed</p>
            </div>
          )}
          {activeTool === "json-formatter" && <JSONFormatterTool />}
          {activeTool === "base64" && <Base64Tool />}
          {activeTool === "url-encoder" && <URLEncoderTool />}
          {activeTool === "regex-tester" && <RegexTesterTool />}
          {activeTool === "uuid" && <UUIDGeneratorTool />}
          {activeTool === "password" && <PasswordGeneratorTool />}
          {activeTool === "timestamp" && <TimestampTool />}
          {activeTool === "word-counter" && <WordCounterTool />}
          {activeTool === "jwt-decoder" && <JWTDecoderTool />}
          {activeTool === "color-picker" && <ColorPickerTool />}
          {(activeTool === "markdown-preview" || activeTool === "diff-checker") && (
            <div className="rounded-2xl border border-border/50 bg-card p-8 text-center">
              <p className="text-muted-foreground">{tool?.name} — Coming soon!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button onClick={copy} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
      {copied ? <><Check className="h-3.5 w-3.5 text-green-400" />Copied!</> : <><Copy className="h-3.5 w-3.5" />Copy</>}
    </button>
  )
}

const ta = "w-full rounded-xl border border-border/50 bg-background p-3 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"

function JSONFormatterTool() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [error, setError] = useState("")

  const format = () => {
    try { setOutput(JSON.stringify(JSON.parse(input), null, 2)); setError("") }
    catch { setError("Invalid JSON"); setOutput("") }
  }
  const minify = () => {
    try { setOutput(JSON.stringify(JSON.parse(input))); setError("") }
    catch { setError("Invalid JSON"); setOutput("") }
  }

  return (
    <ToolCard title="JSON Formatter & Validator">
      <textarea className={ta} rows={8} placeholder='{"key": "value"}' value={input} onChange={(e) => setInput(e.target.value)} />
      <div className="flex gap-2 mt-2">
        <button onClick={format} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground">Format</button>
        <button onClick={minify} className="rounded-lg border border-border/50 px-4 py-2 text-xs">Minify</button>
        {error && <span className="text-xs text-red-400 self-center">{error}</span>}
      </div>
      {output && (
        <div className="relative mt-3">
          <div className="absolute top-2 right-2"><CopyButton text={output} /></div>
          <pre className="rounded-xl border border-green-500/20 bg-green-500/5 p-3 text-xs overflow-auto max-h-60 text-green-400">{output}</pre>
        </div>
      )}
    </ToolCard>
  )
}

function Base64Tool() {
  const [tab, setTab] = useState<"encode" | "decode">("encode")
  const [input, setInput] = useState("")
  const output = tab === "encode" ? btoa(unescape(encodeURIComponent(input))) : (() => { try { return decodeURIComponent(escape(atob(input))) } catch { return "Invalid Base64" } })()

  return (
    <ToolCard title="Base64 Encoder / Decoder">
      <div className="flex gap-2 mb-3">
        {(["encode", "decode"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-4 py-1.5 text-xs font-medium capitalize transition-colors ${tab === t ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground"}`}>{t}</button>
        ))}
      </div>
      <textarea className={ta} rows={5} placeholder={tab === "encode" ? "Enter text to encode..." : "Enter Base64 to decode..."} value={input} onChange={(e) => setInput(e.target.value)} />
      {input && (
        <div className="relative mt-3">
          <div className="absolute top-2 right-2"><CopyButton text={output} /></div>
          <pre className="rounded-xl border border-border/50 bg-muted/30 p-3 text-xs break-all">{output}</pre>
        </div>
      )}
    </ToolCard>
  )
}

function URLEncoderTool() {
  const [tab, setTab] = useState<"encode" | "decode">("encode")
  const [input, setInput] = useState("")
  const output = tab === "encode" ? encodeURIComponent(input) : (() => { try { return decodeURIComponent(input) } catch { return "Invalid URL encoding" } })()

  return (
    <ToolCard title="URL Encoder / Decoder">
      <div className="flex gap-2 mb-3">
        {(["encode", "decode"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-4 py-1.5 text-xs font-medium capitalize ${tab === t ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground"}`}>{t}</button>
        ))}
      </div>
      <textarea className={ta} rows={4} placeholder="Enter URL or text..." value={input} onChange={(e) => setInput(e.target.value)} />
      {input && (
        <div className="relative mt-3">
          <div className="absolute top-2 right-2"><CopyButton text={output} /></div>
          <pre className="rounded-xl border border-border/50 bg-muted/30 p-3 text-xs break-all">{output}</pre>
        </div>
      )}
    </ToolCard>
  )
}

function RegexTesterTool() {
  const [pattern, setPattern] = useState("")
  const [flags, setFlags] = useState("g")
  const [testStr, setTestStr] = useState("")

  let matchCount = 0
  let highlighted = testStr
  if (pattern) {
    try {
      const regex = new RegExp(pattern, flags)
      const matches = [...testStr.matchAll(new RegExp(pattern, flags.includes("g") ? flags : flags + "g"))]
      matchCount = matches.length
      highlighted = testStr.replace(regex, (m) => `__MATCH_START__${m}__MATCH_END__`)
    } catch {}
  }

  return (
    <ToolCard title="Regex Tester">
      <div className="flex gap-2 mb-3">
        <div className="flex-1 flex items-center gap-2 rounded-xl border border-border/50 bg-background px-3 py-2">
          <span className="text-muted-foreground text-sm font-mono">/</span>
          <input className="flex-1 bg-transparent text-sm font-mono focus:outline-none" placeholder="pattern" value={pattern} onChange={(e) => setPattern(e.target.value)} />
          <span className="text-muted-foreground text-sm font-mono">/{flags}</span>
        </div>
        <input className="w-20 rounded-xl border border-border/50 bg-background px-3 py-2 text-sm font-mono focus:outline-none" value={flags} onChange={(e) => setFlags(e.target.value)} placeholder="gim" />
      </div>
      <textarea className={ta} rows={5} placeholder="Test string..." value={testStr} onChange={(e) => setTestStr(e.target.value)} />
      {testStr && pattern && (
        <div className="mt-3 rounded-xl border border-border/50 bg-muted/30 p-3">
          <p className="text-xs text-muted-foreground mb-2">{matchCount} match{matchCount !== 1 ? "es" : ""}</p>
          <div className="text-sm font-mono whitespace-pre-wrap">
            {highlighted.split("__MATCH_START__").map((part, i) => {
              if (i === 0) return <span key={i}>{part}</span>
              const [match, rest] = part.split("__MATCH_END__")
              return <span key={i}><mark className="bg-yellow-400/30 text-yellow-300 rounded px-0.5">{match}</mark>{rest}</span>
            })}
          </div>
        </div>
      )}
    </ToolCard>
  )
}

function UUIDGeneratorTool() {
  const [uuids, setUuids] = useState<string[]>([crypto.randomUUID()])
  const generate = () => setUuids([...Array(5)].map(() => crypto.randomUUID()))
  return (
    <ToolCard title="UUID Generator">
      <button onClick={generate} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground mb-3">Generate 5 UUIDs</button>
      <div className="space-y-2">
        {uuids.map((id) => (
          <div key={id} className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-background px-3 py-2">
            <code className="text-xs font-mono">{id}</code>
            <CopyButton text={id} />
          </div>
        ))}
      </div>
    </ToolCard>
  )
}

function PasswordGeneratorTool() {
  const [length, setLength] = useState(16)
  const [password, setPassword] = useState("")
  const [opts, setOpts] = useState({ upper: true, lower: true, digits: true, symbols: true })

  const generate = () => {
    let chars = ""
    if (opts.upper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    if (opts.lower) chars += "abcdefghijklmnopqrstuvwxyz"
    if (opts.digits) chars += "0123456789"
    if (opts.symbols) chars += "!@#$%^&*()-_=+[]{}|;:,.<>?"
    if (!chars) return
    setPassword([...Array(length)].map(() => chars[Math.floor(Math.random() * chars.length)]).join(""))
  }

  return (
    <ToolCard title="Password Generator">
      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between">
          <label className="text-xs text-muted-foreground">Length: {length}</label>
          <input type="range" min={8} max={64} value={length} onChange={(e) => setLength(Number(e.target.value))} className="w-40" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(opts) as Array<keyof typeof opts>).map((k) => (
            <label key={k} className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
              <input type="checkbox" checked={opts[k]} onChange={(e) => setOpts((o) => ({ ...o, [k]: e.target.checked }))} />
              {k === "upper" ? "Uppercase" : k === "lower" ? "Lowercase" : k === "digits" ? "Numbers" : "Symbols"}
            </label>
          ))}
        </div>
        <button onClick={generate} className="w-full rounded-lg bg-primary py-2 text-xs font-semibold text-primary-foreground">Generate Password</button>
      </div>
      {password && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3">
          <code className="text-sm font-mono text-green-400 break-all">{password}</code>
          <CopyButton text={password} />
        </div>
      )}
    </ToolCard>
  )
}

function TimestampTool() {
  const [unix, setUnix] = useState(String(Math.floor(Date.now() / 1000)))
  const date = unix ? new Date(Number(unix) * 1000) : null
  return (
    <ToolCard title="Timestamp Converter">
      <div className="space-y-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Unix Timestamp</label>
          <input className="w-full mt-1 rounded-lg border border-border/50 bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/50" value={unix} onChange={(e) => setUnix(e.target.value)} />
        </div>
        {date && !isNaN(date.getTime()) && (
          <div className="space-y-2">
            {[
              { label: "Local", value: date.toLocaleString() },
              { label: "UTC", value: date.toUTCString() },
              { label: "ISO 8601", value: date.toISOString() },
              { label: "Relative", value: getRelativeTime(date) },
            ].map((r) => (
              <div key={r.label} className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-background px-3 py-2">
                <div><span className="text-[10px] text-muted-foreground">{r.label}</span><p className="text-sm">{r.value}</p></div>
                <CopyButton text={r.value} />
              </div>
            ))}
          </div>
        )}
        <button onClick={() => setUnix(String(Math.floor(Date.now() / 1000)))} className="text-xs text-primary hover:underline">Use current time</button>
      </div>
    </ToolCard>
  )
}

function WordCounterTool() {
  const [text, setText] = useState("")
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const chars = text.length
  const lines = text.split("\n").length
  const readTime = Math.ceil(words / 200)

  return (
    <ToolCard title="Word Counter">
      <textarea className={ta} rows={8} placeholder="Type or paste text here..." value={text} onChange={(e) => setText(e.target.value)} />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
        {[
          { label: "Words", value: words },
          { label: "Characters", value: chars },
          { label: "Lines", value: lines },
          { label: "Read Time", value: `${readTime}m` },
        ].map((s) => (
          <div key={s.label} className="rounded-lg border border-border/50 bg-muted/30 p-3 text-center">
            <div className="text-xl font-bold">{s.value}</div>
            <div className="text-[10px] text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>
    </ToolCard>
  )
}

function JWTDecoderTool() {
  const [token, setToken] = useState("")
  let decoded: { header: object; payload: object; valid: boolean } | null = null
  if (token) {
    try {
      const [h, p] = token.split(".")
      decoded = {
        header: JSON.parse(atob(h)),
        payload: JSON.parse(atob(p.replace(/-/g, "+").replace(/_/g, "/"))),
        valid: true,
      }
    } catch { decoded = null }
  }

  return (
    <ToolCard title="JWT Decoder">
      <textarea className={ta} rows={4} placeholder="Paste your JWT token..." value={token} onChange={(e) => setToken(e.target.value)} />
      {token && !decoded && <p className="text-xs text-red-400 mt-2">Invalid JWT token</p>}
      {decoded && (
        <div className="space-y-3 mt-3">
          {[
            { label: "Header", data: decoded.header },
            { label: "Payload", data: decoded.payload },
          ].map(({ label, data }) => (
            <div key={label}>
              <p className="text-xs font-semibold text-muted-foreground mb-1">{label}</p>
              <pre className="rounded-xl border border-border/50 bg-muted/30 p-3 text-xs overflow-auto">{JSON.stringify(data, null, 2)}</pre>
            </div>
          ))}
        </div>
      )}
    </ToolCard>
  )
}

function ColorPickerTool() {
  const [color, setColor] = useState("#3b82f6")
  const hex = color
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16)
  const rgb = `rgb(${r}, ${g}, ${b})`
  const h = Math.round(Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180 / Math.PI)
  const hsl = `hsl(${h < 0 ? h + 360 : h}, ${Math.round((Math.max(r, g, b) - Math.min(r, g, b)) / 255 * 100)}%, ${Math.round((Math.max(r, g, b) + Math.min(r, g, b)) / 255 * 50)}%)`

  return (
    <ToolCard title="Color Picker & Converter">
      <div className="flex items-center gap-4 mb-5">
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-16 w-16 cursor-pointer rounded-xl border-0 p-0.5" />
        <div className="h-16 flex-1 rounded-xl" style={{ backgroundColor: color }} />
      </div>
      <div className="space-y-2">
        {[
          { label: "HEX", value: hex.toUpperCase() },
          { label: "RGB", value: rgb },
          { label: "HSL", value: hsl },
        ].map((c) => (
          <div key={c.label} className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-background px-3 py-2">
            <div><span className="text-[10px] text-muted-foreground">{c.label}</span><p className="text-sm font-mono">{c.value}</p></div>
            <CopyButton text={c.value} />
          </div>
        ))}
      </div>
    </ToolCard>
  )
}

function ToolCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border/50 bg-card p-6">
      <h2 className="font-bold text-lg mb-5">{title}</h2>
      {children}
    </div>
  )
}

function getRelativeTime(date: Date): string {
  const diff = Date.now() - date.getTime()
  const abs = Math.abs(diff)
  if (abs < 60000) return diff > 0 ? "just now" : "in a moment"
  if (abs < 3600000) return `${Math.floor(abs / 60000)}m ${diff > 0 ? "ago" : "from now"}`
  if (abs < 86400000) return `${Math.floor(abs / 3600000)}h ${diff > 0 ? "ago" : "from now"}`
  return `${Math.floor(abs / 86400000)}d ${diff > 0 ? "ago" : "from now"}`
}
