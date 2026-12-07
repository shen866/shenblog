---
aside: false
title: 笔记
---

<script setup>
import { data as posts } from '../.vitepress/theme/data/posts.data.js'
const notePosts = posts.filter((p) => p.url.startsWith('/notes/'))
const intros = {
  人工智能: '/notes/intro/ai',
  工程化: '/notes/intro/engineering',
  工具: '/notes/intro/tools',
}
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

<section v-for="[category, notes] in groups" :key="category">
  <h2>{{ category }}（{{ notes.length }}）</h2>
  <p v-if="intros[category]"><a :href="intros[category]">{{ category }}笔记序章与目录</a></p>
  <PostList compact :posts="notes" />
</section>
