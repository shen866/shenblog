import { measureText, pack, renderFrame, sizes, version } from './layout.js'

const byId = id => document.getElementById(id)
const input = byId('entries')
const seedInput = byId('seed')
const status = byId('status')
const matchStatus = byId('match-status')
const copyStatus = byId('copy-status')
const previews = byId('previews')
const copyButton = byId('copy')
const matchButton = byId('match')
const tryButton = byId('try')
const randomButton = byId('random')
const saveButton = byId('save')
const site = 'http://127.0.0.1:1313'
const measure = measureText()
let matched
let trial
let busy = false

function controls() {
  input.disabled = busy
  seedInput.disabled = busy || !matched
  matchButton.disabled = busy || !input.value.trim()
  copyButton.disabled = busy || !byId('prompt').value
  tryButton.disabled = busy || !matched
  randomButton.disabled = busy || !matched
  saveButton.disabled = busy || !trial
  for (const select of byId('matches').querySelectorAll('select')) select.disabled = busy
}

async function api(path, payload) {
  const response = await fetch(path, payload && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error)
  return data
}

async function run(action, notice = status) {
  if (busy) return
  busy = true
  controls()
  try {
    await action()
  } catch (error) {
    notice.textContent = error.message
  } finally {
    busy = false
    controls()
  }
}

function serialize(entries) {
  input.value = JSON.stringify(entries, null, 2)
}

function originals(data) {
  return data.map(({ text, kind, source }) => ({ text, kind, source }))
}

function displayMatches(rows, entries) {
  const list = byId('matches')
  list.replaceChildren()
  for (const [index, row] of rows.entries()) {
    const line = document.createElement('li')
    const quote = document.createElement('strong')
    quote.textContent = row.text || '空摘录'
    line.append(quote)
    if (row.error) {
      const error = document.createElement('span')
      error.className = 'problem'
      error.textContent = row.error
      line.append(error)
    }
    if (row.options.length) {
      const select = document.createElement('select')
      select.setAttribute('aria-label', '为第 ' + (index + 1) + ' 条候选选择来源')
      select.add(new Option('请选择原文', ''))
      for (const option of row.options) {
        select.add(new Option(option.title + (option.date ? ' · ' + option.date : ''), option.source))
      }
      select.value = entries[index].source || ''
      select.addEventListener('change', () => {
        entries[index].source = select.value
        serialize(entries)
        void match(entries)
      })
      line.append(select)
    }
    list.append(line)
  }
}

function randomSeed() {
  return crypto.getRandomValues(new Uint32Array(1))[0]
}

function showLayouts(snapshot) {
  for (const name of Object.keys(sizes)) {
    renderFrame(byId(name), snapshot.layouts[name], snapshot.candidates, site)
  }
  previews.hidden = false
}

async function trySeed(seed) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new Error('请输入 0 至 4294967295 的整数。')
  trial = undefined
  status.textContent = '正在试排。'
  seedInput.value = seed
  await document.fonts.ready
  const layouts = Object.fromEntries(Object.entries(sizes).map(([name, [width, height]]) =>
    [name, pack(matched.candidates, seed, width, height, measure)]))
  if (Object.values(layouts).some(layout => !layout.placements.length)) {
    throw new Error('至少一个尺寸无法放下摘录。请缩短候选后重新试排。')
  }
  trial = { ...matched, version, seed, layouts }
  showLayouts(trial)
  const counts = ['desktop', 'tablet', 'mobile'].map(name => layouts[name].placements.length)
  status.textContent = 'Seed ' + seed + ' · 桌面、平板、手机分别显示 ' + counts.join(' / ') + ' 条'
}

async function match(entries) {
  await run(async () => {
    matched = trial = undefined
    previews.hidden = true
    status.textContent = ''
    matchStatus.textContent = '正在核对原文。'
    let rows = entries
    if (!rows) {
      try {
        rows = JSON.parse(input.value.trim().replace(/^```(?:json)?\s*|\s*```$/gi, ''))
      } catch {
        throw new Error('无法读取 JSON。请粘贴 AI Coding 工具返回的完整数组。')
      }
    }
    const result = await api('/api/match', { entries: rows })
    const selected = originals(result.rows)
    serialize(selected)
    displayMatches(result.rows, selected)
    if (result.rows.some(row => row.error)) {
      matchStatus.textContent = '已匹配 ' + result.candidates.length + ' / ' + result.rows.length + ' 条。处理标出的条目后再试排。'
      return
    }
    matched = { entries: selected, candidates: result.candidates }
    matchStatus.textContent = result.candidates.length + ' 条候选已匹配，可以试排。'
    try {
      await trySeed(seedInput.value === '' ? randomSeed() : seedInput.valueAsNumber)
    } catch (error) {
      status.textContent = error.message
    }
  }, matchStatus)
}

input.addEventListener('input', () => {
  matched = trial = undefined
  byId('matches').replaceChildren()
  previews.hidden = true
  status.textContent = ''
  matchStatus.textContent = input.value.trim() ? '请点击「匹配原文」。' : ''
  controls()
})
seedInput.addEventListener('input', () => {
  trial = undefined
  status.textContent = 'Seed 已修改，请用这个 Seed 重新试排。'
  controls()
})
matchButton.addEventListener('click', () => void match())
tryButton.addEventListener('click', () => void run(() => trySeed(seedInput.valueAsNumber)))
randomButton.addEventListener('click', () => void run(() => trySeed(randomSeed())))
saveButton.addEventListener('click', () => void run(async () => {
  const saved = await api('/api/save', trial)
  status.textContent = '已保存 Seed ' + saved.seed + ' 到 ' + saved.path + '。'
}))

copyButton.addEventListener('click', () => void run(async () => {
  const prompt = byId('prompt')
  try {
    await navigator.clipboard.writeText(prompt.value)
    copyStatus.textContent = '已复制。到 shenblog 项目的新会话粘贴即可。'
  } catch {
    prompt.focus()
    prompt.select()
    copyStatus.textContent = '提示词已选中，请手动复制。'
  }
}, copyStatus))

void run(async () => {
  const { saved, prompt } = await api('/api/state')
  byId('prompt').value = prompt
  if (!saved) return
  serialize(originals(saved.candidates))
  seedInput.value = saved.seed
  showLayouts(saved)
  status.textContent = '当前采用 Seed ' + saved.seed + '。重新匹配候选后可以试排或替换。'
}, copyStatus)
