import type { CSSProperties, ReactNode } from "react"

export const ART = `███╗   ██╗  ██████╗  ███████╗
████╗  ██║ ██╔═████╗ ██╔════╝
██╔██╗ ██║ ██║██╔██║ ███████╗
██║╚██╗██║ ████╔╝██║ ╚════██║
██║ ╚████║ ╚██████╔╝ ███████║
╚═╝  ╚═══╝  ╚═════╝  ╚══════╝`

const INFO: { k: string; v: ReactNode }[] = [
  { k: "OS", v: "Japan · Tsukuba" },
  { k: "Host", v: "University of Tsukuba" },
  { k: "Role", v: "Software Developer" },
  { k: "Uptime", v: <>3+ years <span className="mut">in production</span></> },
  { k: "Shell", v: "Django · React · Next.js" },
  { k: "Stack", v: "Python · TypeScript · PostgreSQL" },
  { k: "Cloud", v: "GCP · Redis · Docker" },
  { k: "Locale", v: "tk_TM · ru_RU · en_US" },
]

const SWATCH = [
  "var(--red)",
  "var(--amber)",
  "var(--green)",
  "var(--blue)",
  "var(--magenta)",
  "var(--text-dim)",
]

export function FetchPanel({ status, style }: { status: string; style?: CSSProperties }) {
  return (
    <div className="fetch" style={style}>
      <pre className="fetch-art" aria-hidden="true">
        {ART}
        <span className="sub">noxur05 // make it run, then make it good</span>
      </pre>
      <dl className="fetch-info">
        <div className="fetch-id">
          bagtiyar<span className="at">@</span>noxur05
        </div>
        <div className="fetch-rule">────────────────────────────</div>
        {INFO.map(({ k, v }) => (
          <div className="fetch-row" key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
        <div className="fetch-row">
          <dt>Status</dt>
          <dd>
            <span style={{ color: "var(--green)" }}>●</span> {status}
          </dd>
        </div>
        <div className="fetch-swatch" aria-hidden="true">
          {SWATCH.map((c, i) => (
            <i key={i} style={{ background: c }} />
          ))}
        </div>
      </dl>
    </div>
  )
}
