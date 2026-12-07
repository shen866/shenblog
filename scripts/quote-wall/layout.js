export const version = 1
export const sizes = { mobile: [360, 320], tablet: [760, 350], desktop: [1320, 420] }
const forbiddenUpright = /\p{Script=Latin}/u
const centerpieceKinds = new Set(['question', 'conclusion', 'principle'])
const directions = ['horizontal', 'horizontal', 'horizontal', 'horizontal', 'horizontal', 'upright', 'rotated']

function generator(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export function measureText() {
  const element = document.createElement('span')
  element.className = 'measure quote-wall-text'
  element.setAttribute('aria-hidden', 'true')
  document.body.append(element)
  return (text, size, direction, weight) => {
    element.textContent = text
    element.style.fontSize = size + 'px'
    element.style.fontWeight = weight
    element.style.writingMode = direction === 'upright' ? 'vertical-rl' : 'horizontal-tb'
    element.style.textOrientation = direction === 'upright' ? 'upright' : 'mixed'
    const { width, height } = element.getBoundingClientRect()
    return direction === 'rotated' ? [height, width] : [width, height]
  }
}

function allowedDirection(entry, direction) {
  if (entry.kind === 'formula') return 'horizontal'
  if (direction === 'upright' && forbiddenUpright.test(entry.text)) return 'rotated'
  return direction
}

export function pack(candidates, seed, width, height, measure) {
  const random = generator(seed)
  const mobile = width < 650
  const padding = mobile ? 8 : 12
  const step = mobile ? 4 : 5
  const limit = Math.max(17, Math.round(width * height / 13000))
  const order = candidates.map(entry => ({
    entry,
    key: -Math.log(1 - random()) / entry.weight,
  })).sort((a, b) => a.key - b.key).map(item => item.entry)

  const points = []
  for (let y = padding; y < height - padding; y += step) {
    for (let x = padding; x < width - padding; x += step) {
      const distance = ((x - width / 2) / width) ** 2 + ((y - height / 2) / height) ** 2
      if (distance < .29) points.push({ x, y, score: distance + random() * .035 })
    }
  }
  points.sort((a, b) => a.score - b.score)
  points.unshift({ x: width / 2, y: height / 2 })

  const placements = []
  function place(entry, size, direction, weight) {
    const [textWidth, textHeight] = measure(entry.text, size, direction, weight)
    const w = Math.ceil(textWidth) + 4
    const h = Math.ceil(textHeight) + 4
    if (w > width - 2 * padding || h > height - 2 * padding) return false

    const gap = (mobile ? 6 : 9) + (size >= 26 ? 2 : 0)
    const inset = width * .14
    for (const point of points) {
      if (direction !== 'horizontal' && (point.x < inset || point.x > width - inset)) continue
      const x = Math.round(point.x - w / 2)
      const y = Math.round(point.y - h / 2)
      if (x < padding || y < padding || x + w > width - padding || y + h > height - padding) continue
      if (placements.some(box => x + w + gap > box.x && x - gap < box.x + box.width &&
        y + h + gap > box.y && y - gap < box.y + box.height)) continue

      placements.push({ id: entry.id, x, y, width: w, height: h, size, weight, direction })
      return true
    }
    return false
  }

  const center = [...order.filter(entry => centerpieceKinds.has(entry.kind)), ...order.filter(entry => !centerpieceKinds.has(entry.kind))]
  const centerSize = Math.min(45, Math.max(17, Math.round(width / 28)))
  const main = center.find(entry => place(entry, centerSize, 'horizontal', 750) || place(entry, 14, 'horizontal', 750))
  const rest = order.filter(entry => entry !== main)
  const upright = rest.find(entry => entry.kind !== 'formula' && !forbiddenUpright.test(entry.text))
  const rotated = rest.find(entry => entry !== upright && entry.kind !== 'formula')

  for (const [index, entry] of rest.entries()) {
    if (placements.length >= limit) break
    const direction = allowedDirection(entry, entry === upright ? 'upright' :
      entry === rotated ? 'rotated' : directions[Math.floor(random() * directions.length)])
    const weight = random() < .4 ? 750 : 600
    const maximum = mobile ? 26 : 41
    const size = Math.round(13 + (maximum - 13) * random() ** (1 + index / 28))
    const placed = place(entry, size, direction, weight)
    if (!placed && (entry === upright || entry === rotated || !placements.length)) {
      place(entry, 12, direction, weight) || place(entry, 12, 'horizontal', weight)
    }
  }
  return { width, height, placements }
}

export function renderFrame(frame, layout, candidates, site) {
  const entries = new Map(candidates.map(entry => [entry.id, entry]))
  const { width, height, placements } = layout
  frame.style.setProperty('--wall-width', width)
  frame.style.setProperty('--wall-height', height)
  frame.replaceChildren()
  for (const [index, item] of placements.entries()) {
    const entry = entries.get(item.id)
    const link = document.createElement('a')
    link.className = 'quote-wall-box'
    link.href = site + entry.url
    link.dataset.direction = item.direction
    if (item.y + item.height / 2 > height * .52) link.dataset.tipAbove = ''
    for (const [name, value] of Object.entries({
      x: item.x * 100 / width, y: item.y * 100 / height,
      w: item.width * 100 / width, h: item.height * 100 / height,
      size: item.size * 100 / width, weight: item.weight,
    })) link.style.setProperty('--quote-' + name, value)

    const quote = document.createElement('span')
    quote.className = 'quote-wall-text'
    quote.textContent = entry.text
    const tip = document.createElement('span')
    tip.className = 'quote-wall-tip'
    tip.id = frame.id + '-' + index
    link.setAttribute('aria-describedby', tip.id)
    const title = document.createElement('strong')
    title.textContent = entry.title
    tip.append(title)
    for (const text of [entry.description, entry.date].filter(Boolean)) {
      const detail = document.createElement('span')
      detail.textContent = text
      tip.append(detail)
    }
    link.append(quote, tip)
    frame.append(link)
  }
}
