---
title: 标签
---

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vitepress'
import { data as posts } from '../data/posts.data.js'

const route = useRoute()

const tagMap = new Map()
for (const post of posts) {
  for (const tag of post.frontmatter.tags || []) {
    if (!tagMap.has(tag)) tagMap.set(tag, [])
    tagMap.get(tag).push(post)
  }
}

const tags = [...tagMap.entries()].sort(
  (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])
)

const active = computed(() => {
  const q = route.query?.tag
  const tag = Array.isArray(q) ? q[0] : q
  return typeof tag === 'string' ? tag : ''
})

const filtered = computed(() => (active.value ? tagMap.get(active.value) || [] : []))
</script>

<p class="page-summary">共 {{ tags.length }} 个标签，点击标签筛选文章</p>

<div class="tag-cloud">
  <a
    v-for="[tag, list] in tags"
    :key="tag"
    :href="active === tag ? '/tags/' : `/tags/?tag=${encodeURIComponent(tag)}`"
    class="tag-chip"
    :class="{ active: active === tag }"
  >
    <span>#{{ tag }}</span>
    <span class="tag-chip-count">{{ list.length }}</span>
  </a>
</div>

<template v-if="active">
  <h2 style="margin-top: 2rem">#{{ active }} 下的 {{ filtered.length }} 篇文章</h2>
  <PostList :posts="filtered" />
</template>
