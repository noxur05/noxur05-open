"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { useLanguage } from "@/components/language-provider"

function useClock() {
  const [time, setTime] = useState("--:--")
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Tokyo",
    })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const id = window.setInterval(tick, 10_000)
    return () => window.clearInterval(id)
  }, [])
  return time
}

export default function StatusBar() {
  const [mounted, setMounted] = useState(false)
  const { resolvedTheme, theme } = useTheme()
  const { language } = useLanguage()
  const time = useClock()

  useEffect(() => setMounted(true), [])
  const isDark = (mounted ? resolvedTheme || theme : "dark") === "dark"

  return (
    <div className="statusbar" role="status" aria-hidden="true">
      <span className="sb-mode">NORMAL</span>
      <span className="sb-branch">⎇ main</span>
      <span className="sb-spacer" />
      <span className="sb-seg sb-hide-sm">~/portfolio</span>
      <span className="sb-seg sb-hide-sm">utf-8</span>
      <span className="sb-seg">{mounted ? language.toUpperCase() : "EN"}</span>
      <span className="sb-seg sb-hide-sm">{mounted ? (isDark ? "dark" : "light") : "dark"}</span>
      <span className="sb-seg sb-online">●<span className="sb-lbl"> online</span></span>
      <span className="sb-seg">{time} +09</span>
    </div>
  )
}
