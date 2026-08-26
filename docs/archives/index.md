---
title: 归档
---

<script setup>
import { data as posts } from '../data/posts.data.js'

const byYear = new Map()
for (const post of posts) {
  const year = String(post.frontmatter.date).slice(0, 4)
  if (!byYear.has(year)) byYear.set(year, [])
  byYear.get(year).push(post)
}
const years = [...byYear.keys()].sort((a, b) => Number(b) - Number(a))
</script>

<div class="page-header">
  <p class="page-kicker">Timeline</p>
  <h1 class="page-display-title">Archives</h1>
  <p class="page-lead">共 {{ posts.length }} 篇文章，按年份归档</p>
</div>

<div v-for="year in years" :key="year" class="archive-year">
  <h2 class="archive-year-title">
    {{ year }}
    <span class="archive-count">{{ byYear.get(year).length }} 篇</span>
  </h2>
  <ul class="archive-list">
    <li v-for="post in byYear.get(year)" :key="post.url">
      <time>{{ String(post.frontmatter.date).slice(5) }}</time>
      <a :href="post.url">{{ post.frontmatter.title }}</a>
    </li>
  </ul>
</div>
