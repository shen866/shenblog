import { defineConfig } from 'vitepress'
import { seriesSidebar } from "./series-sidebar.mts"

const hostname = 'https://page.shen00.top'

// 中文分词：按标点/空白切词，并为连续中文段额外生成二元组，提升子串搜索召回
function tokenize(text: string): string[] {
  const tokens: string[] = []
  for (const word of text.split(/[\n\r\p{Z}\p{P}]+/u)) {
    if (!word) continue
    tokens.push(word)
    const cjkRuns = word.match(/[\u4e00-\u9fff]{2,}/g) || []
    for (const run of cjkRuns) {
      for (let i = 0; i < run.length - 1; i++) tokens.push(run.slice(i, i + 2))
    }
  }
  return tokens
}

const seriesByPage = seriesSidebar()

export default defineConfig({
  markdown: { math: true, headers: { level: [2, 3, 4] } },
  transformPageData(page) {
    const path = '/' + page.relativePath
    const groups = seriesByPage[path] ?? (path.startsWith('/notes/ai-') ? seriesByPage['/notes/ai-'] : undefined)
    if (Array.isArray(groups)) {
      Object.assign(page.frontmatter, { layout: 'ReadingPage', outline: false, readingSeries: groups[0] })
    }
  },
  lang: 'zh-CN',
  title: 'shen 的博客',
  description: '一个前端程序员的个人博客，记录个人成长与前端技术',
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'alternate icon', type: 'image/x-icon', href: '/favicon.ico' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=Noto+Serif+SC:wght@400;700&display=swap',
      },
    ],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'shen 的博客' }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
  ],
  cleanUrls: true,
  sitemap: { hostname },
  themeConfig: {
    siteTitle: 'shen 的博客',
    nav: [
      { text: '文章', link: '/blog/' },
      { text: '笔记', link: '/notes/' },
      { text: '标签', link: '/tags/' },
      { text: '归档', link: '/archives/' },
    ],
    search: {
      provider: 'local',
      options: {
        miniSearch: {
          options: {
            tokenize,
            processTerm: (term: string) => (term.length <= 1 ? null : term.slice(0, 40)),
          },
          searchOptions: { fuzzy: 0.2, prefix: true, boost: { title: 4, headers: 2 } },
        },
        translations: {
          button: { buttonText: '搜索文章', buttonAriaLabel: '搜索文章' },
          modal: {
            noResultsText: '没有找到结果',
            resetButtonTitle: '清除查询',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
          },
        },
      },
    },
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '系列目录',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    externalLinkIcon: true,
    socialLinks: [{ icon: 'github', link: 'https://github.com/shen866' }],
    footer: {
      message: '由 VitePress 驱动',
      copyright: '© 2024 - 2026 shen. 个人博客',
    },
  },
})
