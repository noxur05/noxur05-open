"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import ReactMarkdown from "react-markdown"
import { useTheme } from "next-themes"
import { useLanguage } from "@/components/language-provider"
import { useGetSkillsQuery, type Skill } from "@/store/api/v1/skillsApi"
import { useSendContactFormMutation } from "@/store/api/v1/mailApi"
import {
  useSendChatMessageMutation,
  getSessionId,
  setSessionId,
  clearSession,
} from "@/store/api/v1/chatApi"
import { FetchPanel } from "@/components/fetch-panel"
import {
  resolvePath,
  getNode,
  listDir,
  basename,
  displayPath,
  completePath,
  commonPrefix,
  START,
  USER,
  HOST,
  type VNode,
  type RenderId,
} from "@/lib/vfs"

const STACK_FALLBACK: Skill[] = [
  { id: "be", order: 1, title_en: "Backend", title_ru: "Backend", title_tk: "Backend", items: ["Python", "Django", "DRF", "PostgreSQL", "Redis", "Celery"] },
  { id: "fe", order: 2, title_en: "Frontend", title_ru: "Frontend", title_tk: "Frontend", items: ["React", "Next.js", "TypeScript", "Redux", "Tailwind"] },
  { id: "infra", order: 3, title_en: "Infra", title_ru: "Infra", title_tk: "Infra", items: ["GCP", "Docker", "Nginx", "CI/CD", "Linux"] },
  { id: "tools", order: 4, title_en: "Tools", title_ru: "Tools", title_tk: "Tools", items: ["Git", "REST", "Postman", "Figma"] },
]

// the real command list `help` prints — verbs, like a Linux shell.
// arg:true → the command takes an argument, so click/Tab inserts it (with a
// trailing space) instead of running it bare.
const COMMAND_HELP: { name: string; desc: string; arg?: boolean }[] = [
  { name: "ls", desc: "list directory contents" },
  { name: "cd", desc: "change directory", arg: true },
  { name: "pwd", desc: "print working directory" },
  { name: "cat", desc: "print a file", arg: true },
  { name: "tree", desc: "show the directory tree" },
  { name: "clear", desc: "clear the screen" },
  { name: "echo", desc: "print text", arg: true },
  { name: "date", desc: "current time in Tsukuba" },
  { name: "whoami", desc: "print the current user" },
  { name: "man", desc: "show a command's manual", arg: true },
  { name: "history", desc: "show command history" },
  { name: "fastfetch", desc: "system info card" },
  { name: "theme", desc: "switch dark / light" },
  { name: "lang", desc: "switch en / tk / ru", arg: true },
  { name: "resume", desc: "download my résumé" },
  { name: "assistant", desc: "chat with my AI assistant" },
  { name: "contact", desc: "send me a message" },
  { name: "social", desc: "social profiles" },
  { name: "links", desc: "project links" },
  { name: "help", desc: "list all commands" },
]
const AI_SLASH = [
  { name: "/clear", desc: "reset the chat session" },
  { name: "/exit", desc: "leave the assistant" },
]

// every command token, for first-word tab-completion
const COMMANDS = [
  "help", "about", "whoami", "ls", "skills", "stack", "cat", "contact",
  "social", "links", "assistant", "chat", "cv", "resume", "theme", "lang",
  "man", "pwd", "cd", "tree", "date", "echo", "fastfetch", "neofetch",
  "clear", "history", "exit",
]
// commands whose arguments are filesystem paths (so Tab completes the tree)
const PATH_CMDS = new Set(["cat", "cd", "ls", "tree"])
const DIR_ONLY = new Set(["cd"])

// per-command usage, keyed by the typed command token (incl. aliases)
const USAGE: Record<string, string> = {
  help: "help — list all commands",
  cat: "cat <file…> — print a file (about.md · skills.json · experience.log · projects/…)",
  about: "about — read about.md (alias: cat about.md)",
  whoami: "whoami — print the current user",
  skills: "skills — my tech stack (alias: cat skills.json)",
  stack: "skills — my tech stack",
  "./contact.sh": "./contact.sh — show contact info, then send a message",
  contact: "contact — show contact info, then send a message",
  assistant: "assistant — chat with my AI assistant (/exit to leave)",
  chat: "assistant — chat with my AI assistant",
  cv: "resume — download my résumé (PDF)",
  resume: "resume — download my résumé (PDF)",
  ls: "ls [-l|-a|-la] [path] — list directory contents",
  pwd: "pwd — print the current directory",
  tree: "tree [path] — print the directory tree",
  theme: "theme [dark|light] — toggle or set the color theme",
  lang: "lang <en|tk|ru> — set the language",
  clear: "clear — clear the screen",
  echo: "echo <text…> — print text",
  date: "date — current time in Tsukuba (+09)",
  social: "social — my social profiles (github · linkedin · telegram)",
  links: "links — my project links (gifthub · flowterra-trading · noxur05.com)",
  fastfetch: "fastfetch — show the system card",
  cd: "cd [dir] — change directory (cd ~ home · cd .. up · cd - back)",
  man: "man <command> — show usage for a command",
}

type Mode = "cmd" | "ai" | "mail"
interface Block { kind: "in" | "out"; node: ReactNode }

export default function Terminal() {
  const { t, language, setLanguage } = useLanguage()
  const { setTheme, resolvedTheme, theme } = useTheme()
  const { data: skills } = useGetSkillsQuery()
  const [sendChat] = useSendChatMessageMutation()
  const [sendContact] = useSendContactFormMutation()

  const inputRef = useRef<HTMLInputElement>(null)
  const shellRef = useRef<HTMLDivElement>(null)
  const history = useRef<string[]>([])
  const histIdx = useRef<number>(-1)
  const runRef = useRef<(raw: string) => void>(() => {})

  const [input, setInput] = useState("")
  const [mode, setMode] = useState<Mode>("cmd")
  const [busy, setBusy] = useState(false)
  const mailStep = useRef(0)
  const mailData = useRef({ name: "", email: "" })
  const [blocks, setBlocks] = useState<Block[]>([])
  const [cwd, setCwd] = useState<string>(START)
  const prevCwd = useRef<string>(START)

  // keep the prompt focused on load and across mode/busy transitions
  // (a disabled input drops focus during AI/mail requests; refocus once enabled)
  useEffect(() => {
    if (!busy) inputRef.current?.focus({ preventScroll: true })
  }, [busy, mode])

  useEffect(() => {
    const el = shellRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [blocks, input])

  // mobile keyboard: track the on-screen keyboard height via visualViewport and
  // expose it as --kb so the terminal can lift its prompt above the keyboard.
  // (iOS Safari ignores the `interactive-widget` viewport hint, so we do it here.)
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const sync = () => {
      const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop)
      document.documentElement.style.setProperty("--kb", `${Math.round(inset)}px`)
      const el = shellRef.current
      if (el) el.scrollTop = el.scrollHeight
    }
    sync()
    vv.addEventListener("resize", sync)
    vv.addEventListener("scroll", sync)
    return () => {
      vv.removeEventListener("resize", sync)
      vv.removeEventListener("scroll", sync)
      document.documentElement.style.removeProperty("--kb")
    }
  }, [])

  useEffect(() => {
    const handler = (e: Event) => {
      const cmd = String((e as CustomEvent).detail || "")
      setMode("cmd")
      mailStep.current = 0
      runRef.current(cmd)
      inputRef.current?.focus({ preventScroll: true })
    }
    window.addEventListener("noxur:cmd", handler)
    return () => window.removeEventListener("noxur:cmd", handler)
  }, [])

  const push = (...items: Block[]) =>
    setBlocks((b) => {
      const next = [...b, ...items]
      return next.length > 400 ? next.slice(next.length - 400) : next
    })
  const out = (node: ReactNode): Block => ({ kind: "out", node })
  const stackRows = skills && skills.length ? [...skills].sort((a, b) => a.order - b.order) : STACK_FALLBACK
  const catTitle = (cat: Skill) => {
    const key = `title_${language}` as keyof Skill
    return String((typeof cat[key] === "string" && cat[key]) || cat.title_en)
  }

  // ── shared content blocks (reused by short + file-style commands) ────
  const aboutOut = (): ReactNode => (
    <div className="about-grid">
      <figure className="ph-fig" style={{ margin: 0 }}>
        <div className="ph"><img src="/me/me.jpeg" alt="Bagtiyar Rejepov" loading="lazy" /></div>
        <figcaption className="ph-cap"><span className="perm">-rw-r--r--</span><span>me.jpeg</span></figcaption>
      </figure>
      <div className="doc">
        <h3 className="doc-h h1">whoami</h3>
        <p>{t.aboutBio1}</p>
        <p>{t.aboutBio2}</p>
        <h3 className="doc-h">env</h3>
        <div className="kv-list">
          {t.factLabels.map((l, i) => (
            <div className="kv" key={l}><span className="k">{l}</span><span className="v">{t.factValues[i]}</span></div>
          ))}
        </div>
        <h3 className="doc-h">links</h3>
        <div className="doc-links">
          <a className="doc-link" href="https://github.com/noxur05" target="_blank" rel="noopener noreferrer">github.com/noxur05</a>
          <a className="doc-link" href="https://linkedin.com/in/bagtiyar-rejepov-20a683343" target="_blank" rel="noopener noreferrer">linkedin.com/in/bagtiyar-rejepov</a>
          <a className="doc-link" href="https://t.me/noxur05" target="_blank" rel="noopener noreferrer">t.me/noxur05</a>
          <a className="doc-link" href="mailto:rejepowbagtyyar05@gmail.com">rejepowbagtyyar05@gmail.com</a>
        </div>
      </div>
    </div>
  )

  const skillsJsonOut = (): ReactNode => (
    <div className="t-json">
      <div><span className="jb">{"{"}</span></div>
      {stackRows.map((cat, i) => (
        <div className="json-row" key={cat.id}>
          {"  "}<span className="jk">&quot;{catTitle(cat).toLowerCase()}&quot;</span>
          <span className="jb">: [</span>
          {cat.items.map((it, j) => (
            <span key={`${it}-${j}`}>
              <span className="jv">&quot;{it}&quot;</span>{j < cat.items.length - 1 ? <span className="jb">, </span> : null}
            </span>
          ))}
          <span className="jb">]</span>{i < stackRows.length - 1 ? <span className="jb">,</span> : null}
        </div>
      ))}
      <div><span className="jb">{"}"}</span></div>
    </div>
  )

  const experienceOut = (): ReactNode => (
    <div>
      {t.expJobs.map((j, i) => (
        <div className="t-exp" key={i}>
          <div className="t-exp-head">
            <span className="t-exp-date">{j.date}</span>
            <span className="t-exp-titles">
              <span className="t-exp-role">{j.role}</span>
              <span className="t-exp-co">{j.company}</span>
            </span>
          </div>
          <div className="t-exp-desc">{j.desc}</div>
          <div className="t-exp-tags">{j.tags.join(" · ")}</div>
        </div>
      ))}
    </div>
  )

  const contactOut = (): ReactNode => (
    <div>
      <div className="t-dim">{t.contactBody}</div>
      <div style={{ marginTop: 8 }}>
        <div><span className="t-amber">email</span>{"    "}rejepowbagtyyar05@gmail.com</div>
        <div><span className="t-amber">github</span>{"   "}github.com/noxur05</div>
        <div><span className="t-amber">telegram</span>{" "}t.me/noxur05</div>
      </div>
    </div>
  )

  // map a virtual file's render id → its rich React output
  const renderFile = (id: RenderId): ReactNode => {
    if (id === "about") return aboutOut()
    if (id === "skills") return skillsJsonOut()
    if (id === "experience") return experienceOut()
    return contactOut()
  }

  const cwdLabel = displayPath(cwd)
  const dirClass = (n: VNode) =>
    n.type === "dir" ? "t-blue" : n.exec ? "t-green" : "t-amber"

  // the full user@host:cwd shell prompt, live (reused by the input + echoes)
  const promptNode = (
    <span className="bash-prompt" aria-hidden="true">
      <span className="p-host">{USER}@{HOST}</span>:<span className="p-path">{cwdLabel}</span>
      <span className="p-dollar">$</span>
    </span>
  )

  // keep the header's title path in sync with the working directory
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("noxur:cwd", { detail: cwdLabel }))
  }, [cwdLabel])

  const startMail = () => {
    setMode("mail")
    mailStep.current = 0
    mailData.current = { name: "", email: "" }
    push(out(
      <div style={{ marginTop: 8 }}>
        <div className="t-amber" style={{ fontWeight: 700 }}>✉ send a message</div>
        <div className="t-dim">what&apos;s your name? <span className="t-muted">(type /exit to cancel)</span></div>
      </div>,
    ))
  }

  // ── command-mode executor ───────────────────────────────────────────
  const run = (raw: string) => {
    const line = raw.trim()
    push({ kind: "in", node: <>{promptNode} {raw}</> })
    if (!line) return
    history.current.push(line)
    histIdx.current = history.current.length
    const [cmd, ...args] = line.split(/\s+/)
    const c = cmd.toLowerCase()

    // professional CLI: handle --help/-h, then reject any unknown flag, before running
    if (USAGE[c]) {
      if (args.includes("-h") || args.includes("--help")) {
        push(out(<span className="t-dim">usage: {USAGE[c]}</span>))
        return
      }
      const badFlag = c === "ls" || c === "echo" || c === "cd" ? undefined : args.find((a) => a.startsWith("-"))
      if (badFlag) {
        push(out(<span className="t-red">{c}: unknown option &apos;{badFlag}&apos; · try <span className="t-amber">{c} --help</span></span>))
        return
      }
    }

    switch (c) {
      case "help": {
        const topic = args[0]?.toLowerCase()
        if (topic && USAGE[topic]) { push(out(<span className="t-dim">usage: {USAGE[topic]}</span>)); break }
        push(out(
          <div className="t-help">
            <div className="t-dim" style={{ marginBottom: 6 }}>available commands · run <span className="t-amber">&lt;command&gt; --help</span> for usage</div>
            {COMMAND_HELP.map(({ name, desc }) => (
              <div key={name}>
                <span className="t-amber">{name.padEnd(18)}</span>
                <span className="t-dim">{desc}</span>
              </div>
            ))}
          </div>,
        ))
        break
      }

      case "about":
        push(out(aboutOut()))
        break

      case "whoami":
        push(out(
          <div>
            <span className="t-amber">bagtiyar</span> <span className="t-dim">— full-stack engineer (you&apos;re browsing as guest)</span>
            <div className="t-muted">run <span className="t-amber">cat about.md</span> for the full bio</div>
          </div>,
        ))
        break

      case "ls": {
        const bad = args.find((a) => a.startsWith("-") && !/^-[la]+$/.test(a))
        if (bad) { push(out(<span className="t-red">ls: invalid option &apos;{bad}&apos; · valid: -l, -a, -la</span>)); break }
        const flags = args.filter((a) => a.startsWith("-")).join("")
        const all = flags.includes("a")
        const long = flags.includes("l")
        const pathArg = args.find((a) => !a.startsWith("-"))
        const target = resolvePath(cwd, pathArg ?? ".")
        const node = getNode(target)
        if (!node) { push(out(<span className="t-red">ls: cannot access &apos;{pathArg}&apos;: No such file or directory</span>)); break }
        const entries = node.type === "dir"
          ? listDir(node, all)
          : [{ name: basename(target), node }]
        const label = (e: { name: string; node: VNode }) => e.node.type === "dir" ? e.name + "/" : e.name
        const size = (n: VNode) => (n.type === "dir" ? "4.0K" : n.size)
        push(out(
          long ? (
            <div className="t-ls-long">
              {entries.map((e) => (
                <div key={e.name}>
                  <span className="t-muted">{e.node.perm}{"  "}{size(e.node).padStart(5)}{"  "}</span>
                  <span className={dirClass(e.node)}>{label(e)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="t-ls">
              {entries.map((e) => <span key={e.name} className={dirClass(e.node)}>{label(e)}</span>)}
            </div>
          ),
        ))
        break
      }

      case "skills":
      case "stack":
        push(out(skillsJsonOut()))
        break

      case "cat": {
        const files = args.filter((a) => !a.startsWith("-"))
        if (!files.length) { push(out(<span className="t-red">usage: cat &lt;file&gt; — try <span className="t-amber">about.md</span>, <span className="t-amber">skills.json</span></span>)); break }
        for (const arg of files) {
          const node = getNode(resolvePath(cwd, arg))
          if (!node) push(out(<span className="t-red">cat: {arg}: No such file or directory</span>))
          else if (node.type === "dir") push(out(<span className="t-red">cat: {arg}: Is a directory</span>))
          else if (node.render) {
            push(out(renderFile(node.render)))
            if (node.render === "contact") push(out(<span className="t-muted">→ run <span className="t-amber">./contact.sh</span> to send a message</span>))
          } else if (node.binary) push(out(<span className="t-muted">cat: {basename(arg)}: binary file — run <span className="t-amber">resume</span> to download</span>))
          else push(out(
            <div className="t-md t-readme">
              <ReactMarkdown components={{ a: ({ node: _n, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" /> }}>
                {node.text ?? ""}
              </ReactMarkdown>
            </div>,
          ))
        }
        break
      }

      // ./contact.sh executes the script: show contact info, then send a message
      case "contact":
      case "./contact.sh":
      case "contact.sh":
      case "mail":
      case "hire":
      case "./hire.sh":
      case "hire.sh":
        push(out(contactOut()))
        startMail()
        break

      case "social":
        push(out(
          <div>
            <div>→ <a className="doc-link" href="https://github.com/noxur05" target="_blank" rel="noopener noreferrer">github.com/noxur05</a></div>
            <div>→ <a className="doc-link" href="https://linkedin.com/in/bagtiyar-rejepov-20a683343" target="_blank" rel="noopener noreferrer">linkedin.com/in/bagtiyar-rejepov</a></div>
            <div>→ <a className="doc-link" href="https://t.me/noxur05" target="_blank" rel="noopener noreferrer">t.me/noxur05</a></div>
          </div>,
        ))
        break

      case "links":
        push(out(
          <div>
            <div>→ <a className="doc-link" href="https://gifthub.gifts" target="_blank" rel="noopener noreferrer">gifthub.gifts</a></div>
            <div>→ <a className="doc-link" href="https://www.flowterratrading-fzco.com/" target="_blank" rel="noopener noreferrer">flowterratrading-fzco.com</a></div>
            <div>→ <a className="doc-link" href="https://noxur05.com" target="_blank" rel="noopener noreferrer">noxur05.com</a></div>
          </div>,
        ))
        break

      case "assistant":
      case "chat":
      case "claude":
        setMode("ai")
        push(out(
          <div className="t-ai-banner">
            <div className="t-magenta" style={{ fontWeight: 700 }}>◆ assistant — chat with Bagtiyar&apos;s AI</div>
            <div className="t-dim">{t.aiGreeting}</div>
            <div className="t-muted">type a message · <span className="t-amber">/clear</span> reset session · <span className="t-amber">/exit</span> leave</div>
          </div>,
        ))
        break

      case "cv":
      case "resume": {
        const a = document.createElement("a")
        a.href = "/resume.pdf"
        a.download = "Bagtyyar_Rejepov_Resume.pdf"
        document.body.appendChild(a)
        a.click()
        a.remove()
        push(out(<span className="t-green">⤓ downloading Bagtyyar_Rejepov_Resume.pdf …</span>))
        break
      }

      case "theme": {
        const want = args.find((a) => !a.startsWith("-"))?.toLowerCase()
        if (want && want !== "dark" && want !== "light") {
          push(out(<span className="t-red">theme: invalid option &apos;{want}&apos; · {USAGE.theme}</span>))
          break
        }
        const cur = (resolvedTheme || theme) === "dark" ? "dark" : "light"
        const next = want === "dark" || want === "light" ? want : cur === "dark" ? "light" : "dark"
        setTheme(next)
        push(out(<span className="t-dim">theme → <span className="t-amber">{next}</span></span>))
        break
      }

      case "lang": {
        const want = args.find((a) => !a.startsWith("-"))?.toLowerCase()
        if (want === "en" || want === "tk" || want === "ru") {
          setLanguage(want)
          push(out(<span className="t-dim">lang → <span className="t-amber">{want}</span></span>))
        } else push(out(<span className="t-red">{USAGE.lang}</span>))
        break
      }

      case "man": {
        const target = args[0]?.toLowerCase()
        if (!target) { push(out(<span className="t-red">what manual page do you want? e.g. <span className="t-amber">man theme</span></span>)); break }
        push(out(USAGE[target]
          ? <span className="t-dim">{USAGE[target]}</span>
          : <span className="t-red">No manual entry for {target}</span>))
        break
      }

      case "pwd":
        push(out(<span className="t-dim">{cwd}</span>))
        break

      case "cd": {
        const raw0 = args.find((a) => !a.startsWith("-")) ?? "~"
        const dest = raw0 === "-" ? prevCwd.current : resolvePath(cwd, raw0)
        const node = getNode(dest)
        if (!node) push(out(<span className="t-red">cd: {raw0}: No such file or directory</span>))
        else if (node.type !== "dir") push(out(<span className="t-red">cd: {raw0}: Not a directory</span>))
        else {
          prevCwd.current = cwd
          setCwd(dest)
          if (raw0 === "-") push(out(<span className="t-dim">{displayPath(dest)}</span>))
        }
        break
      }

      case "tree": {
        const start = resolvePath(cwd, args.find((a) => !a.startsWith("-")) ?? ".")
        const node = getNode(start)
        if (!node) { push(out(<span className="t-red">{args[0]}: No such file or directory</span>)); break }
        const lines: ReactNode[] = []
        let dirs = 0
        let files = 0
        const walk = (n: VNode, prefix: string) => {
          if (n.type !== "dir") return
          const entries = listDir(n)
          entries.forEach((e, i) => {
            const last = i === entries.length - 1
            const isDir = e.node.type === "dir"
            if (isDir) dirs++
            else files++
            lines.push(
              <div key={prefix + e.name}>
                <span className="t-muted">{prefix}{last ? "└── " : "├── "}</span>
                <span className={dirClass(e.node)}>{e.name}{isDir ? "/" : ""}</span>
              </div>,
            )
            if (isDir) walk(e.node, prefix + (last ? "    " : "│   "))
          })
        }
        walk(node, "")
        push(out(
          <div className="t-ls-long">
            <div><span className="t-blue">{displayPath(start)}</span></div>
            {lines}
            <div className="t-muted" style={{ marginTop: 4 }}>
              {dirs} director{dirs === 1 ? "y" : "ies"}, {files} file{files === 1 ? "" : "s"}
            </div>
          </div>,
        ))
        break
      }

      case "date":
        push(out(<span className="t-dim">{new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tokyo" }).format(new Date())} +09</span>))
        break

      case "echo":
        push(out(<span>{args.join(" ")}</span>))
        break

      case "neofetch":
      case "fastfetch":
        push(out(<FetchPanel status="available for work" />))
        break

      case "clear":
      case "cls":
        setBlocks([])
        break

      case "history":
        push(out(<div>{history.current.map((h, i) => <div className="t-dim" key={i}>{String(i + 1).padStart(3)}  {h}</div>)}</div>))
        break

      case "sudo":
        push(out(<span className="t-red">🔒 permission denied: guests are not in the sudoers file. This incident will be reported.</span>))
        break

      case "rm":
        push(out(<span className="t-red">nice try 🙂</span>))
        break

      case "exit":
      case "q":
        push(out(<span className="t-muted">already at the top-level shell</span>))
        break

      default:
        push(
          out(<span className="t-red">command not found: {cmd}</span>),
          out(<span className="t-muted">type <span className="t-amber">help</span> for a list of commands</span>),
        )
    }
  }
  runRef.current = run

  // ── AI chat mode (Claude-style) ─────────────────────────────────────
  const handleAi = async (value: string) => {
    const v = value.trim()
    push({ kind: "in", node: <><span className="pfx" style={{ color: "var(--magenta)" }}>❯</span> {value}</> })
    if (!v) return
    if (v.startsWith("/")) {
      const s = v.slice(1).toLowerCase()
      if (s === "clear" || s === "reset") { clearSession(); push(out(<span className="t-amber">⟳ session cleared — starting fresh</span>)); return }
      if (s === "exit" || s === "quit" || s === "q") { setMode("cmd"); push(out(<span className="t-dim">← left the assistant</span>)); return }
      if (s === "help") { push(out(<span className="t-dim"><span className="t-amber">/clear</span> reset session · <span className="t-amber">/exit</span> leave · or just type to chat</span>)); return }
      push(out(<span className="t-red">unknown: /{s} — try /clear or /exit</span>))
      return
    }
    setBusy(true)
    try {
      const res = await sendChat({ message: v, session_id: getSessionId() }).unwrap()
      if (res.session_id) setSessionId(res.session_id)
      push(out(<div className="t-ai"><span className="lbl">assistant</span><div className="t-md"><ReactMarkdown components={{ a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" /> }}>{res.response}</ReactMarkdown></div></div>))
    } catch {
      push(out(<span className="t-red">{t.aiError}</span>))
    } finally {
      setBusy(false)
      inputRef.current?.focus({ preventScroll: true })
    }
  }

  // ── interactive mail flow ───────────────────────────────────────────
  const mailLabel = () => ["name", "email", "message"][mailStep.current] + " ❯"
  const handleMail = async (value: string) => {
    const v = value.trim()
    push({ kind: "in", node: <><span className="pfx" style={{ color: "var(--amber)" }}>{mailLabel()}</span> {value}</> })
    const low = v.toLowerCase()
    if (low === "/exit" || low === "cancel" || low === "exit") {
      setMode("cmd"); mailStep.current = 0
      push(out(<span className="t-muted">✗ cancelled</span>))
      return
    }
    if (mailStep.current === 0) {
      if (!v) return
      mailData.current.name = v; mailStep.current = 1
      push(out(<span className="t-dim">your email?</span>))
      return
    }
    if (mailStep.current === 1) {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { push(out(<span className="t-red">hmm, that&apos;s not a valid email — try again</span>)); return }
      mailData.current.email = v; mailStep.current = 2
      push(out(<span className="t-dim">your message? (one line)</span>))
      return
    }
    if (!v) { push(out(<span className="t-red">message can&apos;t be empty — type your message</span>)); return }
    setBusy(true)
    try {
      await sendContact({ name: mailData.current.name, email: mailData.current.email, message: v }).unwrap()
      push(out(<span className="t-green">✓ exit 0 — message delivered. {t.formThanksBody}</span>))
    } catch {
      push(out(<span className="t-red">✗ {t.formError}</span>))
    } finally {
      setBusy(false); setMode("cmd"); mailStep.current = 0
      mailData.current = { name: "", email: "" }
      inputRef.current?.focus({ preventScroll: true })
    }
  }

  // ── live command helper (filters as you type) ───────────────────────
  const tok = input.trimStart().toLowerCase()
  const helperItems =
    mode === "ai"
      ? input.startsWith("/") ? AI_SLASH.filter((s) => s.name.startsWith(tok || "/")) : []
      : mode === "cmd" && tok.length > 0
        ? COMMAND_HELP.filter((c) => c.name.startsWith(tok))
        : []

  const pick = (item: { name: string; arg?: boolean }) => {
    if (busy) return
    if (item.name.startsWith("/")) { setInput(""); void handleAi(item.name); return }
    if (item.arg) {
      // command needs an argument — drop it in and let the user keep typing
      setInput(item.name + " ")
      inputRef.current?.focus({ preventScroll: true })
      return
    }
    setInput("")
    run(item.name)
    inputRef.current?.focus({ preventScroll: true })
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    const value = input
    setInput("")
    if (mode === "ai") void handleAi(value)
    else if (mode === "mail") void handleMail(value)
    else run(value)
  }

  // bash-style completion: fill the longest common prefix, or list candidates
  const completeToken = (before: string, partial: string, prefix: string, matches: string[]) => {
    if (!matches.length) return
    if (matches.length === 1) {
      const done = matches[0]
      setInput(before + prefix + done + (done.endsWith("/") ? "" : " "))
      return
    }
    const cp = commonPrefix(matches)
    if (cp.length > partial.length) {
      setInput(before + prefix + cp)
    } else {
      push(out(
        <div className="t-ls">
          {matches.map((m) => <span key={m} className={m.endsWith("/") ? "t-blue" : "t-amber"}>{m}</span>)}
        </div>,
      ))
    }
  }

  const handleTabComplete = () => {
    const value = input
    if (!value.includes(" ")) {
      // completing the command name
      const seg = value.toLowerCase()
      completeToken("", seg, "", COMMANDS.filter((n) => n.startsWith(seg)))
      return
    }
    // completing a path argument
    const cmd = value.slice(0, value.indexOf(" ")).toLowerCase()
    if (!PATH_CMDS.has(cmd)) return
    const lastSpace = value.lastIndexOf(" ")
    const token = value.slice(lastSpace + 1)
    if (token.startsWith("-")) return
    const { prefix, matches } = completePath(cwd, token, DIR_ONLY.has(cmd))
    completeToken(value.slice(0, lastSpace + 1), token.slice(prefix.length), prefix, matches)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "c" && e.ctrlKey) {
      e.preventDefault()
      if (mode !== "cmd") { setMode("cmd"); mailStep.current = 0; push(out(<span className="t-muted">^C</span>)) }
      setInput("")
      return
    }
    if (e.key === "Tab") {
      e.preventDefault()
      if (mode === "cmd") handleTabComplete()
      else if (helperItems.length) setInput(helperItems[0].name)
      return
    }
    if (mode !== "cmd") return
    if (e.key === "ArrowUp") {
      e.preventDefault()
      if (!history.current.length) return
      histIdx.current = Math.max(0, histIdx.current - 1)
      setInput(history.current[histIdx.current] ?? "")
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      if (!history.current.length) return
      histIdx.current = Math.min(history.current.length, histIdx.current + 1)
      setInput(history.current[histIdx.current] ?? "")
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault()
      setBlocks([])
    }
  }

  const promptColor = mode === "ai" ? "var(--magenta)" : mode === "mail" ? "var(--amber)" : "var(--green)"
  const promptText = mode === "mail" ? mailLabel() : mode === "ai" ? "assistant ❯" : "❯"
  const placeholder = busy
    ? ""
    : mode === "ai"
      ? "message the assistant · type / for commands"
      : mode === "mail"
        ? ""
        : "type a command — try 'help', or just start typing"

  return (
    <div className="shell" ref={shellRef} onClick={() => inputRef.current?.focus({ preventScroll: true })}>
      <div className="shell-log">
        {blocks.map((b, i) => (
          <div key={i} className={`t-block ${b.kind === "in" ? "t-in" : "t-out"}`}>{b.node}</div>
        ))}
      </div>

      <form className="shell-form" onSubmit={onSubmit}>
        {mode === "cmd"
          ? promptNode
          : <span className="pfx" style={{ color: promptColor }} aria-hidden="true">{promptText}</span>}
        <input
          ref={inputRef}
          className="shell-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={busy}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          inputMode={mode === "mail" && mailStep.current === 1 ? "email" : "text"}
          enterKeyHint={mode === "ai" ? "send" : mode === "mail" ? "next" : "go"}
          aria-label="Terminal — type help and press enter"
          placeholder={placeholder}
        />
        {busy && <span className="shell-busy t-muted">…</span>}
      </form>

      {helperItems.length > 0 && (
        <div className="cmd-helper">
          {helperItems.map((s) => (
            <button
              type="button"
              key={s.name}
              className="cmd-hint"
              onMouseDown={(e) => { e.preventDefault(); pick(s) }}
            >
              <span className="cmd-hint-name">{s.name}</span>
              <span className="cmd-hint-desc">{s.desc}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
