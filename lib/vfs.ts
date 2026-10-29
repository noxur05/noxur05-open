// A tiny in-memory virtual filesystem that backs the terminal's
// ls / cd / cat / pwd / tree commands and tab-completion.
//
// Files that render rich React output (about.md, skills.json, …) carry a
// `render` id; the terminal maps that id to a component. Plain files carry
// `text`. Edit the tree below to add projects, notes, etc.

export type RenderId = "about" | "skills" | "experience" | "contact"

export interface VFile {
  type: "file"
  perm: string
  size: string
  render?: RenderId // rich-rendered portfolio file
  text?: string // plain-text body printed by `cat`
  binary?: boolean // `cat` refuses; e.g. the résumé PDF
  exec?: boolean // shown green (executable)
}

export interface VDir {
  type: "dir"
  perm: string
  children: Record<string, VNode>
}

export type VNode = VFile | VDir

export const USER = "bagtiyar"
export const HOST = "noxur05"
// ~ expands to HOME; the shell opens in START (so the prompt reads ~/portfolio)
export const HOME = "/home/bagtiyar"
export const START = "/home/bagtiyar/portfolio"

const file = (perm: string, size: string, extra: Partial<VFile> = {}): VFile => ({
  type: "file",
  perm,
  size,
  ...extra,
})
const dir = (children: Record<string, VNode>): VDir => ({
  type: "dir",
  perm: "drwxr-xr-x",
  children,
})

const PROJECTS_README = `# projects

\`cd\` into a folder and \`cat README.md\` for details.

- [gifthub](https://gifthub.gifts) — instant gift-card marketplace (backend)
- [flowterra-trading](https://www.flowterratrading-fzco.com/) — energy & chemicals trading firm
- [noxur05.com](https://noxur05.com) — this site, built as a terminal`

const SITE_README = `# noxur05.com

My personal site — built as an interactive terminal.

- **stack** — Next.js 15, React 19, TypeScript, Redux Toolkit, Tailwind
- **features** — three-language i18n (en/tk/ru), contact form, AI assistant

**Link** — [noxur05.com](https://noxur05.com)`

const GIFTHUB_README = `# gifthub

A digital marketplace for instant gift cards — 150+ brands across gaming,
streaming, shopping and mobile, paid in USDT and other stablecoins and
delivered the moment you buy.

- **role** — backend developer
- **link** — [gifthub.gifts](https://gifthub.gifts)`

const FLOWTERRA_README = `# flowterra-trading

Site for a Dubai-based (FZCO) trading & logistics company in the energy and
chemical sectors — industrial chemicals, oil & gas consultancy, CNG, and
petroleum transport.

- **link** — [flowterratrading-fzco.com](https://www.flowterratrading-fzco.com/)`

// the whole tree, rooted at "/"
const root: VDir = dir({
  home: dir({
    bagtiyar: dir({
      portfolio: dir({
        "about.md": file("-rw-r--r--", "2.1K", { render: "about" }),
        "skills.json": file("-rw-r--r--", "0.9K", { render: "skills" }),
        "experience.log": file("-rw-r--r--", "1.4K", { render: "experience" }),
        "contact.sh": file("-rwxr-xr-x", "0.5K", { render: "contact", exec: true }),
        "resume.pdf": file("-rw-r--r--", "61K", { binary: true }),
        projects: dir({
          "README.md": file("-rw-r--r--", "0.3K", { text: PROJECTS_README }),
          "noxur05.com": dir({
            "README.md": file("-rw-r--r--", "0.6K", { text: SITE_README }),
          }),
          gifthub: dir({
            "README.md": file("-rw-r--r--", "0.2K", { text: GIFTHUB_README }),
          }),
          "flowterra-trading": dir({
            "README.md": file("-rw-r--r--", "0.2K", { text: FLOWTERRA_README }),
          }),
        }),
      }),
    }),
  }),
})

// ── path helpers ──────────────────────────────────────────────────────

/** Resolve `input` (absolute, relative, ~, ., ..) against `cwd` → absolute path. */
export function resolvePath(cwd: string, input: string): string {
  const raw = (input ?? "").trim()
  let path: string
  if (raw === "" || raw === "~") path = raw === "~" ? HOME : cwd
  else if (raw.startsWith("~/")) path = HOME + "/" + raw.slice(2)
  else if (raw.startsWith("/")) path = raw
  else path = cwd + "/" + raw

  const stack: string[] = []
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue
    if (part === "..") stack.pop()
    else stack.push(part)
  }
  return "/" + stack.join("/")
}

export function getNode(path: string): VNode | null {
  if (path === "/" || path === "") return root
  let cur: VNode = root
  for (const part of path.split("/")) {
    if (part === "") continue
    if (cur.type !== "dir") return null
    const next: VNode | undefined = cur.children[part]
    if (!next) return null
    cur = next
  }
  return cur
}

export function basename(path: string): string {
  const parts = path.split("/").filter(Boolean)
  return parts.length ? parts[parts.length - 1] : "/"
}

/** Collapse the home prefix to ~ for prompts/output. */
export function displayPath(path: string): string {
  if (path === HOME) return "~"
  if (path.startsWith(HOME + "/")) return "~/" + path.slice(HOME.length + 1)
  return path || "/"
}

export interface Entry {
  name: string
  node: VNode
}

/** Sorted children of a directory; hidden (dot) entries only when `all`. */
export function listDir(node: VDir, all = false): Entry[] {
  return Object.entries(node.children)
    .filter(([name]) => all || !name.startsWith("."))
    .map(([name, n]) => ({ name, node: n }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/**
 * Tab-completion candidates for a partial path typed after a command.
 * Returns the unchanged directory prefix plus matching leaf names
 * (directories carry a trailing slash). `dirsOnly` is for `cd`.
 */
export function completePath(
  cwd: string,
  partial: string,
  dirsOnly = false,
): { prefix: string; matches: string[] } {
  const slash = partial.lastIndexOf("/")
  const prefix = slash >= 0 ? partial.slice(0, slash + 1) : ""
  const seg = slash >= 0 ? partial.slice(slash + 1) : partial
  const dirNode = getNode(resolvePath(cwd, prefix || "."))
  if (!dirNode || dirNode.type !== "dir") return { prefix, matches: [] }

  const matches = Object.entries(dirNode.children)
    .filter(([name, child]) => {
      if (dirsOnly && child.type !== "dir") return false
      if (!seg.startsWith(".") && name.startsWith(".")) return false
      return name.startsWith(seg)
    })
    .map(([name, child]) => name + (child.type === "dir" ? "/" : ""))
    .sort()
  return { prefix, matches }
}

/** Longest common prefix of a list of strings. */
export function commonPrefix(items: string[]): string {
  if (!items.length) return ""
  let p = items[0]
  for (const s of items.slice(1)) {
    let i = 0
    while (i < p.length && i < s.length && p[i] === s[i]) i++
    p = p.slice(0, i)
    if (!p) break
  }
  return p
}
