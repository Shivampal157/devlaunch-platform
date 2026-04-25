"use client"

import { useEffect } from "react"

interface AutoSyncListingsProps {
  type: "internships" | "hackathons" | "oss-programs"
}

export function AutoSyncListings({ type }: AutoSyncListingsProps) {
  useEffect(() => {
    const key = `devlaunch-auto-sync-${type}`
    const lastRun = Number(localStorage.getItem(key) ?? "0")
    const now = Date.now()
    const oneHour = 1000 * 60 * 60

    if (now - lastRun < oneHour) return

    const run = async () => {
      try {
        await fetch("/api/ai/auto-listings/scan", { method: "POST" })
        localStorage.setItem(key, String(Date.now()))
      } catch {
        // Keep silent in UI; page still works with existing data.
      }
    }

    void run()
  }, [type])

  return null
}
