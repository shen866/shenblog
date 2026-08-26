import { createContentLoader } from 'vitepress'

// 全部文章（博客 + 笔记），按发布日期倒序
export default createContentLoader(['blog/*.md', 'notes/*.md'], {
  transformRawData: (data) =>
    data
      .filter((page) => page.frontmatter.date)
      .sort(
        (a, b) =>
          Number(String(b.frontmatter.date).replace(/-/g, '')) -
          Number(String(a.frontmatter.date).replace(/-/g, ''))
      ),
})
