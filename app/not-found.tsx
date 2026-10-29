"use client"

import Link from "next/link"
import { useLanguage } from "@/components/language-provider"

export default function NotFound() {
  const { t } = useLanguage()

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "80px 24px",
      }}
    >
      <div style={{ width: "100%", maxWidth: 560 }}>
        <p className="hero-prompt" style={{ marginBottom: 6 }}>
          <span className="pfx">❯</span> <span className="cmd">cd ~/that-page</span>
        </p>
        <p style={{ color: "var(--red)", marginBottom: 28 }}>
          bash: cd: that-page: No such file or directory
        </p>

        <h1 className="fetch-id" style={{ fontSize: 22, marginBottom: 10 }}>
          404 — {t.notFound.title}
        </h1>
        <p className="comment" style={{ marginBottom: 30, maxWidth: "52ch" }}>
          {t.notFound.description}
        </p>

        <Link href="/" className="run-btn primary">
          <span className="pfx">❯</span> cd ~ &nbsp;{t.notFound.returnHome}
        </Link>
      </div>
    </main>
  )
}
