import { compare, integer, isRecord, sha256, ValidationError } from "./content.ts"
import type { publishedPages } from "./content.ts"

const DIMENSIONS = { accuracy: 40, completeness: 20, clarity: 20, practicality: 20 } as const
const NAVIGATION = new Set(["content/blog/_index.md", "content/notes/_index.md"])

type Scores = Record<keyof typeof DIMENSIONS, number>

export interface ReviewEntry {
  source: string
  title: string
  url: string
  digest?: string
  scores: Scores | null
  total: number | null
  comment: string
}

export interface Review {
  revision: string
  entries: ReviewEntry[]
}

export function articleCatalog(pages: ReturnType<typeof publishedPages>) {
  const articles = new Map(pages.filter(page => !NAVIGATION.has(page.source)).map(page => [
    page.source, { digest: sha256(page.raw), section: page.section, title: page.title, url: page.url },
  ]))
  // Keep the original sorted, ASCII-escaped revision format for existing reviews.
  const ascii = (value: unknown) => JSON.stringify(value)
    .replace(/[^\x20-\x7e]/g, char => "\\u" + char.charCodeAt(0).toString(16).padStart(4, "0"))
  const legacyJson = [...articles].sort(([a], [b]) => compare(a, b)).map(([source, page]) => {
    const fields = Object.entries(page).map(([key, value]) => `${ascii(key)}: ${ascii(value)}`)
    return `${ascii(source)}: {${fields.join(", ")}}`
  }).join(", ")
  return { articles, revision: sha256("{" + legacyJson + "}") }
}

type Articles = ReturnType<typeof articleCatalog>["articles"]

export function reusableReviews(saved: Review | null, articles: Articles, revision: string) {
  const reusable = new Map<string, ReviewEntry>()
  for (const entry of saved?.entries ?? []) {
    const page = articles.get(entry.source)
    if (page && (entry.scores !== null || page.section) &&
      (entry.digest === page.digest || (!Object.hasOwn(entry, "digest") && saved?.revision === revision))) {
      reusable.set(entry.source, entry)
    }
  }
  return reusable
}

export function validateReview(payload: unknown, articles: Articles, revision: string, previous: Review | null): Review {
  if (!isRecord(payload)) throw new ValidationError("评分结果必须是包含 revision 和 entries 的 JSON 对象。")
  if (payload.revision !== revision) throw new ValidationError("评分批次与当前文章不一致。请重新获取清单并复审变动内容。")
  if (!Array.isArray(payload.entries)) throw new ValidationError("评分结果必须包含 entries 数组。")

  const reviews = new Map<string, ReviewEntry>()
  const reusable = reusableReviews(previous, articles, revision)
  for (const [index, entry] of [...reusable.values(), ...payload.entries].entries()) {
    const source = isRecord(entry) ? entry.source : undefined
    const page = typeof source === "string" ? articles.get(source) : undefined
    if (!isRecord(entry) || typeof source !== "string" || !page) {
      throw new ValidationError(`第 ${index + 1} 条的文章路径不在评审清单中。`)
    }
    if (reviews.has(source)) throw new ValidationError(`文章重复：${source}`)
    const comment = typeof entry.comment === "string" ? entry.comment.trim() : ""
    if (!comment) throw new ValidationError(`请填写评语：${source}`)
    const input = entry.scores
    let scores: Scores | null = null
    let total: number | null = null
    if (!(input === null && page.section)) {
      const dimensions = Object.entries(DIMENSIONS)
      if (!isRecord(input) || Object.keys(input).length !== dimensions.length ||
          !dimensions.every(([key, max]) => integer(input[key]) && input[key] >= 0 && input[key] <= max)) {
        throw new ValidationError(`分项无效（准确性 0–40，其余各 0–20，均为整数）：${source}`)
      }
      scores = Object.fromEntries(dimensions.map(([key]) => [key, input[key]])) as Scores
      total = Object.values(scores).reduce((sum, value) => sum + value, 0)
    }
    reviews.set(source, { source, title: page.title, url: page.url, digest: page.digest, scores, total, comment })
  }
  const missing = [...articles.keys()].filter(source => !reviews.has(source)).sort(compare)
  if (missing.length) throw new ValidationError("缺少以下文章的评审：" + missing.join("、"))
  return { revision, entries: [...reviews.values()].sort((a, b) => compare(a.source, b.source)) }
}
