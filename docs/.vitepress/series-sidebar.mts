import { readFileSync, readdirSync } from 'node:fs'
import { posix } from 'node:path'
import type { DefaultTheme } from 'vitepress'

type Item = DefaultTheme.SidebarItem
const docs = new URL('../', import.meta.url)
const read = (path: string) => readFileSync(new URL(path, docs), 'utf8')

export function seriesSidebar(): DefaultTheme.SidebarMulti {
  const sidebar: DefaultTheme.SidebarMulti = {}

  // The introductions own the chapter order and nesting.
  for (const file of readdirSync(new URL('notes/intro/', docs))) {
    if (!file.endsWith('.md')) continue
    const source = read('notes/intro/' + file)
    const intro = '/notes/intro/' + file.slice(0, -3)
    const title = source.match(/^# (.+)$/m)![1]
    const items: Item[] = [{ text: '序章与目录', link: intro }]
    const group = [{ text: title.replace(/序章$/, '') + ' · 系列目录', items }]
    sidebar[intro + '.md'] = group
    const parents: Item[] = []
    const directory = source.split(/^## 目录\s*$/m)[1]?.split(/^## /m)[0] || ''
    for (const match of directory.matchAll(/^( *)- \[([^\]]+)\]\(([^)]+)\)/gm)) {
      const depth = match[1].length / 2
      const link = posix.resolve('/notes/intro', match[3])
      const item: Item = { text: match[2], link }
      const parent = parents[depth - 1]
      if (parent) {
        parent.collapsed = true
        parent.items ??= []
        parent.items.push(item)
      } else {
        items.push(item)
      }
      parents[depth] = item
      parents.length = depth + 1
      sidebar[link + '.md'] = group
    }
  }

  // Older AI note URLs still lead readers into the current series.
  sidebar["/notes/ai-"] = sidebar["/notes/intro/ai.md"]

  // Articles use their existing category when no explicit series is set.
  const groups = new Map<string, Item[]>()
  for (const file of readdirSync(new URL('blog/', docs)).sort()) {
    if (file === 'index.md' || !file.endsWith('.md')) continue
    const meta = read('blog/' + file).split(/^---\s*$/m)[1] || ''
    const field = (key: string) => meta.match(new RegExp('^' + key + ':\\s*(.*?)\\s*$', 'm'))?.[1].replace(/^["']|["']$/g, '')
    const series = field('series') || field('category') || '其他'
    const items = groups.get(series) ?? []
    const link = '/blog/' + file.slice(0, -3)
    items.push({ text: field('title') || file.slice(0, -3), link })
    groups.set(series, items)
    sidebar[link + '.md'] = [{ text: series + ' · 系列目录', items }]
  }
  return sidebar
}
