import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"
import { decodeHTML } from "entities"

export const EDITOR = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(EDITOR, "../..")
export const DATA = join(ROOT, "data/quoteWall.json")
export const QUALITY_DATA = join(ROOT, "data/articleQuality.json")
export const DRAFT = join(ROOT, "data/quoteWallCandidates.json")

export class ValidationError extends Error {}
export class HugoError extends Error {}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
}

export function integer(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value)
}

export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex")
}

export function compare(left: string, right: string) {
  return left < right ? -1 : left > right ? 1 : 0
}

function normalize(value: string) {
  return decodeHTML(value).normalize("NFKC").replace(/[\p{White_Space}\u001c-\u001f]/gu, "")
}

interface Page {
  source: string
  title: string
  url: string
  section: boolean
  raw: string
}

// Hugo emits CSV with doubled quotes and can quote fields containing newlines.
function csvRows(csv: string) {
  const rows: string[][] = []
  let row: string[] = []
  const fields = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r?\n|$)/gy
  while (fields.lastIndex < csv.length) {
    const field = fields.exec(csv)
    if (!field || !field[0]) throw new HugoError("Hugo 返回了无效的文章清单。")
    row.push(field[1]?.replaceAll('""', '"') ?? field[2])
    if (field[3] !== ",") {
      rows.push(row)
      row = []
    }
  }
  if (row.length) rows.push([...row, ""])
  return rows
}

export function publishedPages(hugo: string): Page[] {
  let csv: string
  try {
    csv = execFileSync(hugo, ["list", "published", "--noBuildLock"], {
      cwd: ROOT, encoding: "utf8", maxBuffer: 16 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"],
    })
  } catch (error) {
    const failure = error as Error & { stderr?: string }
    throw new HugoError("Hugo 无法读取站点内容。 " + (failure.stderr?.trim() || failure.message))
  }
  const [headers, ...rows] = csvRows(csv)
  const content = join(ROOT, "content")
  return rows.flatMap(fields => {
    const row = Object.fromEntries(headers.map((header, index) => [header, fields[index]]))
    const source = row.path
    if (!["blog", "notes"].includes(row.section) || !source?.endsWith(".md")) return []
    const path = realpathSync(resolve(ROOT, source))
    return [{
      source, title: row.title, url: new URL(row.permalink).pathname,
      section: row.kind === "section",
      raw: readFileSync(path, "utf8").replace(/\r\n?/g, "\n"),
    }]
  })
}

interface QuoteMetadata {
  source: string
  title: string
  url: string
  date: string
  description: string
}

interface QuoteSource extends QuoteMetadata {
  search: string[]
}

const KINDS = ["term", "question", "conclusion", "formula", "principle"] as const
type QuoteKind = typeof KINDS[number]

export interface Candidate extends QuoteMetadata {
  id: string
  text: string
  kind: QuoteKind
  weight: number
}

export function quoteSources(pages: Page[]) {
  const sources = new Map<string, QuoteSource>()
  for (const { source, title, url, raw } of pages) {
    const front = /^---\n(.*?)\n---\s*\n/s.exec(raw)
    const metadata = front?.[1] ?? ""
    const body = front ? raw.slice(front[0].length) : raw
    const plain = body.replace(/!?\[([^\]]+)\]\([^\n)]+\)/g, "$1")
      .replace(/<\/?[a-zA-Z][^>\n]*>/g, "").replace(/\*\*|__|\x60/g, "")
    sources.set(source, {
      source, title, url,
      date: /^date:\s*['"]?(\d{4}-\d{2}-\d{2})/m.exec(metadata)?.[1] ?? "",
      description: /^description:\s*(.+)$/m.exec(metadata)?.[1].trim().replace(/^["']+|["']+$/g, "") ?? "",
      search: [body, plain, title].map(normalize),
    })
  }
  return sources
}

export function matchCandidates(entries: unknown[], sources: Map<string, QuoteSource>) {
  const dropped: string[] = []
  const matches: Omit<Candidate, "weight">[] = []
  const seen = new Set<string>()
  const counts = new Map<string, number>()

  for (const [index, item] of entries.entries()) {
    const text = isRecord(item) && typeof item.text === "string" ? item.text.trim() : ""
    const needle = normalize(text)
    const kind = isRecord(item) ? KINDS.find(kind => kind === item.kind) : undefined
    if (!needle || [...text].length > 140 || !kind || !isRecord(item) || typeof item.source !== "string") {
      dropped.push(`第 ${index + 1} 条摘录、类别或来源格式不正确。`)
      continue
    }
    const source = item.source
    const page = sources.get(source)
    const count = counts.get(source) ?? 0
    if (!page?.search.some(version => version.includes(needle))) {
      dropped.push(`第 ${index + 1} 条与来源不匹配：${text}（${source}）`)
    } else if (seen.has(needle)) {
      dropped.push(`第 ${index + 1} 条摘录重复：${text}`)
    } else if (count >= 2) {
      dropped.push(`第 ${index + 1} 条来源已达到每篇两条上限：${source}`)
    } else {
      seen.add(needle)
      counts.set(source, count + 1)
      const { search, ...metadata } = page
      matches.push({ ...metadata, id: sha256(source + "\n" + needle).slice(0, 16), text, kind })
    }
  }

  matches.sort((a, b) => compare(b.date, a.date) || compare(a.source, b.source) || compare(a.id, b.id))
  let rank = 0
  const accepted = matches.map((item, index) => {
    if (index > 0 && item.date !== matches[index - 1].date) rank = index
    return { ...item, weight: Number((2 - rank / Math.max(matches.length - 1, 1)).toFixed(6)) }
  })
  return { accepted, dropped }
}

export function validateCandidates(entries: unknown, sources: Map<string, QuoteSource>) {
  if (!Array.isArray(entries) || entries.length < 1 || entries.length > 80) {
    throw new ValidationError("请输入 1 至 80 条候选。")
  }
  const { accepted, dropped } = matchCandidates(entries, sources)
  if (dropped.length) throw new ValidationError(dropped.join("\n"))
  return accepted
}

export function readJson<T>(path: string): T | null {
  try {
    return JSON.parse(readFileSync(path, "utf8"))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null
    throw error
  }
}

export function writeData(path: string, data: unknown) {
  const dir = dirname(path)
  mkdirSync(dir, { recursive: true })
  const staging = mkdtempSync(join(dir, ".quote-wall-"))
  try {
    const file = join(staging, "data.json")
    writeFileSync(file, JSON.stringify(data, null, 2) + "\n", { mode: 0o600 })
    renameSync(file, path)
  } finally {
    rmSync(staging, { recursive: true, force: true })
  }
}
