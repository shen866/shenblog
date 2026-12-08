import { readFileSync } from "node:fs"
import { createServer } from "node:http"
import type { IncomingMessage, ServerResponse } from "node:http"
import { join, relative } from "node:path"
import { isDeepStrictEqual, parseArgs } from "node:util"
import {
  DATA, DRAFT, EDITOR, ROOT, integer, isRecord, publishedPages, quoteSources, readJson,
  validateCandidates, ValidationError, writeData,
} from "./content.ts"
import type { Candidate } from "./content.ts"

const FILES = new Map([
  ["/", [join(EDITOR, "index.html"), "text/html; charset=utf-8"]],
  ["/editor.js", [join(EDITOR, "editor.js"), "text/javascript; charset=utf-8"]],
  ["/layout.js", [join(EDITOR, "layout.js"), "text/javascript; charset=utf-8"]],
  ["/wall.css", [join(ROOT, "assets/css/quote-wall.css"), "text/css; charset=utf-8"]],
])
const SIZES = { mobile: [360, 320], tablet: [760, 350], desktop: [1320, 420] }
const VERSION = 1
const LATIN = /[A-Za-z\u00c0-\u024f\u1e00-\u1eff]/
const MAX_BODY = 1_000_000

function previewCandidates(hugo: string, saved: { candidates: unknown[] } | null) {
  const entries = readJson<unknown[]>(DRAFT) ?? saved?.candidates
  return entries === undefined ? [] : validateCandidates(entries, quoteSources(publishedPages(hugo)))
}

function validateLayout(payload: Record<string, unknown>, candidates: Candidate[]) {
  const { seed, layouts } = payload
  if (payload.version !== VERSION || !integer(seed) || seed < 0 || seed > 0xFFFFFFFF) {
    throw new ValidationError("seed 或布局版本无效。")
  }
  if (!isRecord(layouts) || Object.keys(layouts).length !== Object.keys(SIZES).length ||
      !Object.keys(SIZES).every(size => Object.hasOwn(layouts, size))) {
    throw new ValidationError("需要保存手机、平板和桌面三份排版。")
  }
  const lookup = new Map(candidates.map(candidate => [candidate.id, candidate]))
  for (const [size, [width, height]] of Object.entries(SIZES)) {
    const layout = layouts[size]
    if (!isRecord(layout) || layout.width !== width || layout.height !== height) {
      throw new ValidationError("排版画布尺寸无效。")
    }
    const { placements } = layout
    if (!Array.isArray(placements) || placements.length < 1 || placements.length > lookup.size) {
      throw new ValidationError("排版需要包含至少一个可用摘录。")
    }
    const boxes: { left: number; top: number; right: number; bottom: number }[] = []
    const used = new Set<string>()
    for (const entry of placements) {
      if (!isRecord(entry) || typeof entry.id !== "string" || used.has(entry.id)) {
        throw new ValidationError("排版包含未知或重复的候选。")
      }
      const candidate = lookup.get(entry.id)
      if (!candidate) throw new ValidationError("排版包含未知或重复的候选。")
      const { x, y, width: w, height: h, size: font, weight, direction } = entry
      if (!integer(x) || !integer(y) || !integer(w) || !integer(h) || !integer(font) || !integer(weight)) {
        throw new ValidationError("排版坐标或字号无效。")
      }
      if (x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > width || y + h > height ||
          font < 12 || font > 52 || (weight !== 600 && weight !== 750) ||
          (direction !== "horizontal" && direction !== "upright" && direction !== "rotated") ||
          (candidate.kind === "formula" && direction !== "horizontal") ||
          (direction === "upright" && LATIN.test(candidate.text))) {
        throw new ValidationError("排版包含越界元素或不允许的文字方向。")
      }
      if (boxes.some(box => x < box.right && x + w > box.left && y < box.bottom && y + h > box.top)) {
        throw new ValidationError("排版包含重叠元素。")
      }
      used.add(entry.id)
      boxes.push({ left: x, top: y, right: x + w, bottom: y + h })
    }
  }
  return { version: VERSION, seed, candidates, layouts }
}

function reply(response: ServerResponse, status: number, content: Buffer | string, type: string) {
  response.writeHead(status, {
    "Content-Type": type,
    "Content-Length": Buffer.byteLength(content),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Quote-Wall-Editor": "node",
  })
  response.end(content)
}

function json(response: ServerResponse, status: number, data: unknown) {
  reply(response, status, JSON.stringify(data), "application/json; charset=utf-8")
}

async function readPayload(request: IncomingMessage) {
  const length = Number(request.headers["content-length"] ?? "0")
  const type = request.headers["content-type"]?.split(";")[0].trim().toLowerCase()
  if (type !== "application/json" || !integer(length) || length < 1 || length > MAX_BODY) {
    throw new ValidationError("请求格式或大小不正确。")
  }
  const chunks: Buffer[] = []
  for await (const chunk of request) chunks.push(chunk)
  const payload: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"))
  if (!isRecord(payload)) throw new ValidationError("请求格式不正确。")
  return payload
}

function isInputError(error: unknown) {
  return error instanceof ValidationError || error instanceof SyntaxError
}

async function handle(request: IncomingMessage, response: ServerResponse, hugo: string) {
  const address = request.socket.localPort
  const host = `127.0.0.1:${address}`
  if (request.method === "POST") {
    if (request.headers.host !== host || request.headers.origin !== `http://${host}`) {
      return json(response, 403, { error: "请求需要来自本地编辑页。" })
    }
    if (request.url === "/api/save") {
      const payload = await readPayload(request)
      const candidates = previewCandidates(hugo, readJson(DATA))
      if (!isDeepStrictEqual(payload.candidates, candidates)) {
        throw new ValidationError("候选有变动，请刷新页面并重新试排。")
      }
      const data = validateLayout(payload, candidates)
      writeData(DATA, data)
      return json(response, 200, { path: relative(ROOT, DATA), seed: data.seed })
    }
  } else if (request.method === "GET") {
    if (request.headers.host !== host) return json(response, 403, { error: "请通过 127.0.0.1 访问。" })
    const route = request.url?.split("?")[0] ?? ""
    const file = FILES.get(route)
    if (file) return reply(response, 200, readFileSync(file[0]), file[1])
    if (route === "/api/state") {
      const saved = readJson<{ candidates: unknown[] }>(DATA)
      try {
        return json(response, 200, { saved, candidates: previewCandidates(hugo, saved) })
      } catch (error) {
        if (!isInputError(error)) throw error
        return json(response, 200, { saved, candidates: [], candidateError: String((error as Error).message) })
      }
    }
  }
  json(response, 404, { error: "页面不存在。" })
}

const { values } = parseArgs({ options: {
  port: { type: "string", default: "1314" },
  hugo: { type: "string", default: "hugo" },
} })
const server = createServer((request, response) => {
  handle(request, response, values.hugo).catch(error => {
    if (!response.destroyed) json(response, isInputError(error) ? 400 : 500, { error: error.message })
  })
})
server.listen(Number(values.port), "127.0.0.1", () => {
  const address = server.address()
  if (address && typeof address !== "string") console.log(`文字墙编辑器：http://127.0.0.1:${address.port}/`)
})
