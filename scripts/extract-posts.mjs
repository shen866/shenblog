import fs from 'node:fs'
import path from 'node:path'

const src = fs.readFileSync('llms-full.txt', 'utf8')
const lines = src.split('\n')

// 定位每篇文章的元数据块起始行（"> **类型**："）
const articleStarts = []
for (let i = 0; i < lines.length; i++) {
  if (lines[i].startsWith('> **类型**：')) articleStarts.push(i)
}

const articles = []

for (let a = 0; a < articleStarts.length; a++) {
  const metaStart = articleStarts[a]
  const contentEnd = a + 1 < articleStarts.length ? articleStarts[a + 1] : lines.length

  // 元数据块向上回溯：跳过空行找到紧邻的 "# 标题" 行
  let titleLine = metaStart - 1
  while (titleLine >= 0 && lines[titleLine].trim() === '') titleLine--
  const title = lines[titleLine].replace(/^#\s+/, '').trim()

  // 解析元数据（连续的 "> **字段**：值" 行）
  const meta = {}
  let metaEnd = metaStart
  while (metaEnd < contentEnd && /^> \*\*.+\*\*：/.test(lines[metaEnd])) {
    const m = lines[metaEnd].match(/^> \*\*(.+?)\*\*：(.*)$/)
    if (m) meta[m[1]] = m[2].trim()
    metaEnd++
  }

  // 内容起点：元数据块之后的第一个非空行
  let contentStart = metaEnd
  while (contentStart < contentEnd && lines[contentStart].trim() === '') contentStart++
  // 若内容以重复的 "# 标题" 开头则跳过
  if (contentStart < contentEnd && lines[contentStart].replace(/^#\s+/, '').trim() === title) {
    contentStart++
    while (contentStart < contentEnd && lines[contentStart].trim() === '') contentStart++
  }

  // 内容终点：回溯掉尾部空行、下一篇文章的标题行和 "---" 分隔线
  let contentEndLine = contentEnd
  while (contentEndLine > contentStart && lines[contentEndLine - 1].trim() === '') contentEndLine--
  if (contentEndLine > contentStart && lines[contentEndLine - 1].startsWith('# ')) contentEndLine--
  while (contentEndLine > contentStart && lines[contentEndLine - 1].trim() === '') contentEndLine--
  if (contentEndLine > contentStart && lines[contentEndLine - 1].trim() === '---') contentEndLine--
  while (contentEndLine > contentStart && lines[contentEndLine - 1].trim() === '') contentEndLine--

  const content = lines.slice(contentStart, contentEndLine).join('\n').trim()

  const url = meta['URL'] || ''
  const slug = url.replace(/\/$/, '').split('/').pop() || `post-${a}`

  articles.push({
    title,
    slug,
    type: meta['类型'] || '博客',
    category: meta['分类'] || '',
    tags: (meta['标签'] || '').split(',').map(t => t.trim()).filter(Boolean),
    date: meta['发布日期'] || '',
    description: meta['描述'] || '',
    content,
  })
}

// 写出 Markdown 文件
const allSlugs = new Set(articles.map(a => a.slug))

// 修复站内相对链接：](./slug) → ](./slug.md)
function fixInternalLinks(content) {
  return content.replace(/\]\((\.\/[^)#?]+?)(\.md)?\)/g, (m, path) => {
    const slug = path.replace('./', '')
    return allSlugs.has(slug) ? `](./${slug}.md)` : m
  })
}

let blogCount = 0, noteCount = 0
for (const art of articles) {
  const dir = art.type === '笔记' ? 'docs/notes' : 'docs/blog'
  fs.mkdirSync(dir, { recursive: true })

  const fm = [
    '---',
    `title: ${JSON.stringify(art.title)}`,
    `date: ${JSON.stringify(art.date)}`,
    `category: ${JSON.stringify(art.category)}`,
    `tags:`,
    ...art.tags.map(t => `  - ${JSON.stringify(t)}`),
    `description: ${JSON.stringify(art.description)}`,
    '---',
    '',
    '',
  ].join('\n')

  fs.writeFileSync(path.join(dir, `${art.slug}.md`), fm + fixInternalLinks(art.content) + '\n')
  if (art.type === '笔记') noteCount++
  else blogCount++
}

console.log(`提取完成：博客 ${blogCount} 篇，笔记 ${noteCount} 条`)
for (const a of articles) console.log(`  [${a.date}] ${a.type} | ${a.slug} | ${a.title}`)
