import { execFileSync, spawn } from "node:child_process"
import { readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { setTimeout as delay } from "node:timers/promises"
import { isDeepStrictEqual, parseArgs } from "node:util"
import { articleCatalog, reusableReviews, validateReview } from "./article-quality.ts"
import type { Review, ReviewEntry } from "./article-quality.ts"
import {
  compare, DATA, DRAFT, EDITOR, integer, isRecord, matchCandidates, publishedPages, QUALITY_DATA,
  quoteSources, readJson, ROOT, validateCandidates, ValidationError, writeData,
} from "./content.ts"
import type { Candidate } from "./content.ts"

const HELP = `用法：node scripts/quote-wall/prepare.ts [--hugo <路径>] <命令>

  catalog                     列出待评分的文章
  quote-plan                  列出候选保留和轮换计划
  save-scores <文件或 ->       校验并保存文章评分
  save-candidates <文件或 ->   校验并保存试排候选
  open-preview [--port 1314]   启动或复用试排服务并打开浏览器`

function quoteSummary({ text, kind, source }: Candidate) {
  return { text, kind, source }
}

function quotePlan(sources: ReturnType<typeof quoteSources>, reviews: Map<string, ReviewEntry>, baseline: unknown[]) {
  const dates = [...sources.values()].map(page => page.date).filter(Boolean).sort((a, b) => compare(b, a))
  const recency = new Map<string, number>()
  for (const [rank, date] of dates.entries()) {
    if (!recency.has(date)) recency.set(date, 100 * (1 - rank / Math.max(dates.length - 1, 1)))
  }

  const articles = new Map([...sources].map(([source, { title, date }]) => {
    const score = reviews.get(source)?.total ?? null
    const priority = 0.7 * (score ?? 50) + 0.3 * (recency.get(date) ?? 0)
    return [source, { source, title, date, score, priority: Number(priority.toFixed(4)) }]
  }))
  const { accepted, dropped } = matchCandidates(baseline, sources)
  const limit = Math.min(16, Math.ceil(accepted.length / 5))
  const lowest = [...accepted]
    .sort((a, b) => articles.get(a.source)!.priority - articles.get(b.source)!.priority).slice(0, limit)
  const replaceable = new Set(lowest.map(quote => quote.id))
  return {
    vacancies: 80 - accepted.length,
    dropped,
    retained: accepted.filter(quote => !replaceable.has(quote.id)).map(quoteSummary),
    replaceable: lowest.map(quoteSummary),
    articles: [...articles.values()].sort((a, b) => b.priority - a.priority || compare(a.source, b.source)),
  }
}

async function previewState(port: number) {
  let response: Response
  try {
    response = await fetch(`http://127.0.0.1:${port}/api/state?trial=1`, { signal: AbortSignal.timeout(5000) })
  } catch (error) {
    const cause = (error as Error).cause as NodeJS.ErrnoException | undefined
    if (cause?.code === "ECONNREFUSED") return null
    throw error
  }
  const restart = `端口 ${port} 未提供当前版本的试排服务。请重启试排服务后重试。`
  if (response.status === 404) throw new ValidationError(restart)
  if (!response.ok) throw new ValidationError(`端口 ${port} 上的试排服务返回 HTTP ${response.status}。`)
  if (response.headers.get("X-Quote-Wall-Editor") !== "node") throw new ValidationError(restart)
  const state: unknown = await response.json()
  if (!isRecord(state) || !Object.hasOwn(state, "saved") || !Array.isArray(state.candidates)) {
    throw new ValidationError(restart)
  }
  return { candidates: state.candidates, candidateError: state.candidateError }
}

async function openPreview(hugo: string, port: number) {
  if (!integer(port) || port < 1 || port > 65535) throw new ValidationError("试排端口必须介于 1 和 65535 之间。")
  let state = await previewState(port)
  if (!state) {
    const server = spawn(process.execPath, [join(EDITOR, "serve.ts"), "--hugo", hugo, "--port", String(port)], {
      cwd: ROOT, detached: true, stdio: "ignore",
    })
    let startError: Error | undefined
    server.once("error", error => { startError = error })
    try {
      for (let attempt = 0; !state && attempt < 50; attempt++) {
        await delay(100)
        if (startError) throw startError
        state = await previewState(port)
        if (!state && server.exitCode !== null) throw new ValidationError(`试排服务启动失败（端口 ${port}）。`)
      }
      if (!state) throw new ValidationError(`试排服务启动超时（端口 ${port}）。`)
    } catch (error) {
      if (server.pid && server.exitCode === null) server.kill()
      throw error
    } finally {
      server.unref()
    }
  }
  if (typeof state.candidateError === "string" && state.candidateError) throw new ValidationError(state.candidateError)
  if (!state.candidates.length) throw new ValidationError("没有可试排的候选。请先保存选句。")
  const url = `http://127.0.0.1:${port}/?trial=1`
  try {
    if (process.platform === "win32") {
      execFileSync("rundll32.exe", ["url.dll,FileProtocolHandler", url], { stdio: "ignore" })
    } else {
      execFileSync(process.platform === "darwin" ? "open" : "xdg-open", [url], { stdio: "ignore" })
    }
  } catch {
    throw new ValidationError(`试排服务已就绪，请手动打开 ${url}`)
  }
  console.log(`已打开 ${url}，可试排并选用 Seed。`)
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      hugo: { type: "string", default: "hugo" },
      port: { type: "string" },
      help: { type: "boolean", short: "h" },
    },
  })
  if (values.help) {
    console.log(HELP)
    return
  }
  const [command, input, ...extra] = positionals
  const saves = command === "save-scores" || command === "save-candidates"
  if ((!saves && !["catalog", "quote-plan", "open-preview"].includes(command)) ||
      extra.length || (saves ? input === undefined : input !== undefined) ||
      (values.port !== undefined && command !== "open-preview")) {
    throw new ValidationError(HELP)
  }
  const hugo = values.hugo
  if (command === "open-preview") return openPreview(hugo, Number(values.port ?? 1314))

  const pages = publishedPages(hugo)
  if (command === "save-candidates") {
    const payload: unknown = JSON.parse(readFileSync(input === "-" ? 0 : input, "utf8"))
    const entries = validateCandidates(payload, quoteSources(pages)).map(quoteSummary)
    writeData(DRAFT, entries)
    console.log(`已保存 ${entries.length} 条候选到 ${relative(ROOT, DRAFT)}。`)
    return
  }

  const { articles, revision } = articleCatalog(pages)
  const saved = readJson<Review>(QUALITY_DATA)
  const reusable = reusableReviews(saved, articles, revision)
  if (command === "catalog") {
    const entries = [...articles].sort(([a], [b]) => compare(a, b))
      .filter(([source]) => !reusable.has(source))
      .map(([source, { title, section }]) => ({ source, title, section }))
    console.log(JSON.stringify({ revision, reused: reusable.size, entries }, null, 2))
  } else if (command === "quote-plan") {
    const baseline = readJson<{ candidates: unknown[] }>(DATA)?.candidates ?? readJson<unknown[]>(DRAFT) ?? []
    console.log(JSON.stringify(quotePlan(quoteSources(pages), reusable, baseline), null, 2))
  } else {
    const payload: unknown = JSON.parse(readFileSync(input === "-" ? 0 : input, "utf8"))
    const review = validateReview(payload, articles, revision, saved)
    if (!isDeepStrictEqual(review, saved)) writeData(QUALITY_DATA, review)
    const scores = review.entries.flatMap(entry => entry.total === null ? [] : [entry.total])
    const average = scores.length ? `，平均分 ${(scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1)}` : ""
    console.log(`已保存 ${scores.length} 篇文章的评分${average}到 ${relative(ROOT, QUALITY_DATA)}。`)
  }
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
