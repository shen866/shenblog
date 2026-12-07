import { measureText, pack, renderFrame, sizes, version } from './layout.js'

const byId = id => document.getElementById(id)
const seedInput = byId('seed')
const status = byId('status')
const previews = byId('previews')
const tryButton = byId('try')
const randomButton = byId('random')
const saveButton = byId('save')
const site = 'http://127.0.0.1:1313'
const measure = measureText()
let candidates = []
let trial
let busy = false

function controls() {
  seedInput.disabled = tryButton.disabled = randomButton.disabled = busy || !candidates.length
  saveButton.disabled = busy || !trial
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

async function run(action) {
  if (busy) return
  busy = true
  controls()
  try {
    await action()
  } catch (error) {
    status.textContent = error.message
  } finally {
    busy = false
    controls()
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
    [name, pack(candidates, seed, width, height, measure)]))
  if (Object.values(layouts).some(layout => !layout.placements.length)) {
    throw new Error('至少一个尺寸无法放下摘录。请用 skill 调整候选后刷新页面。')
  }
  trial = { candidates, version, seed, layouts }
  showLayouts(trial)
  const counts = ['desktop', 'tablet', 'mobile'].map(name => layouts[name].placements.length)
  status.textContent = 'Seed ' + seed + ' · 桌面、平板、手机分别显示 ' + counts.join(' / ') + ' 条'
}

seedInput.addEventListener('input', () => {
  trial = undefined
  status.textContent = 'Seed 已修改，请用这个 Seed 重新试排。'
  controls()
})
tryButton.addEventListener('click', () => void run(() => trySeed(seedInput.valueAsNumber)))
randomButton.addEventListener('click', () => void run(() => trySeed(randomSeed())))
saveButton.addEventListener('click', () => void run(async () => {
  const saved = await api('/api/save', trial)
  trial = undefined
  status.textContent = '已选用 Seed ' + saved.seed + '，保存到 ' + saved.path + '。'
}))

void run(async () => {
  const state = await api('/api/state')
  const { saved, candidateError } = state
  candidates = state.candidates
  seedInput.value = saved ? saved.seed : randomSeed()
  if (saved) showLayouts(saved)
  if (candidateError) {
    status.textContent = '请用 skill 修正候选后刷新页面。\n' + candidateError
  } else if (candidates.length) {
    if (new URLSearchParams(location.search).get('trial') === '1') {
      await trySeed(randomSeed())
      return
    }
    status.textContent = (saved ? '当前采用 Seed ' + saved.seed + '。' : '') + '已加载 ' + candidates.length + ' 条候选，可以试排。'
  } else {
    status.textContent = '请先用 $shenblog-quote-wall 准备候选，再刷新页面。'
  }
})
