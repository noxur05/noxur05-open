"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"

const NAV: { cmd: string; label: string }[] = [
  { cmd: "cat ~/portfolio/about.md", label: "about.md" },
  { cmd: "cat ~/portfolio/skills.json", label: "skills.json" },
  { cmd: "cat ~/portfolio/experience.log", label: "experience.log" },
  { cmd: "./contact.sh", label: "contact.sh" },
]

function emit(cmd: string) {
  window.dispatchEvent(new CustomEvent("noxur:cmd", { detail: cmd }))
}

export default function Header() {
  const [mounted, setMounted] = useState(false)
  const [path, setPath] = useState("~/portfolio")
  const { theme, setTheme, resolvedTheme } = useTheme()

  useEffect(() => setMounted(true), [])

  // follow the terminal's working directory (dispatched by the Terminal on cd)
  useEffect(() => {
    const onCwd = (e: Event) => setPath(String((e as CustomEvent).detail || "~/portfolio"))
    window.addEventListener("noxur:cwd", onCwd)
    return () => window.removeEventListener("noxur:cwd", onCwd)
  }, [])

  const current = (mounted ? resolvedTheme || theme : "dark") ?? "dark"
  const isDark = current === "dark"

  return (
    <nav>
      <span className="nav-dots" aria-hidden="true"><i /><i /><i /></span>
      <button className="nav-title" onClick={() => emit("clear")} type="button">
        <b>bagtiyar</b>@<b>noxur05</b>:<span className="tilde">{path}</span>
      </button>

      <ul className="nav-links">
        {NAV.map(({ cmd, label }) => (
          <li key={cmd}>
            <button type="button" onClick={() => emit(cmd)}>{label}</button>
          </li>
        ))}
      </ul>

      <div className="nav-right">
        <button
          className="nav-btn"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          title="Toggle theme"
          type="button"
        >
          {isDark ? "◐" : "◑"}
          <span className="lbl">{mounted ? (isDark ? "dark" : "light") : "dark"}</span>
        </button>
      </div>
    </nav>
  )
}
