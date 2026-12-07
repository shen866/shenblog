---
aside: false
title: 笔记
---

<script setup>
import { data as posts } from '../.vitepress/theme/data/posts.data.js'
const notePosts = posts.filter((p) => p.url.startsWith('/notes/'))
const groups = new Map()
for (const post of notePosts) {
  const category = post.frontmatter.category || '未分类'
  if (!groups.has(category)) groups.set(category, [])
  groups.get(category).push(post)
}
</script>

<PageBanner
  title="笔记"
  :lead="`共 ${notePosts.length} 条笔记`"
/>

[《动手学深度学习》中文版](https://zh.d2l.ai/)


<section v-for="[category, notes] in groups" :key="category">
  <h2>{{ category }}（{{ notes.length }}）</h2>
  <PostList :posts="notes" />
</section>
