---
aside: false
title: 标签
---

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vitepress'
import { data as posts } from '../.vitepress/theme/data/posts.data.js'

const router = useRouter()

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

// VitePress 的 route 不携带 query，需从 location 读取并在路由变化时刷新
const activeTag = ref('')

function readActiveTag() {
  if (typeof window === 'undefined') return
  const tag = new URLSearchParams(window.location.search).get('tag') || ''
  activeTag.value = tag === '人工智能' ? 'AI' : tag
}

onMounted(readActiveTag)
router.onAfterRouteChanged = readActiveTag

const active = computed(() => activeTag.value)

const filtered = computed(() => (active.value ? tagMap.get(active.value) || [] : []))
</script>

<PageBanner
  title="标签"
  :lead="`共 ${tags.length} 个标签，点击标签筛选文章`"
/>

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
  <h2 class="tag-filtered-title">#{{ active }} · {{ filtered.length }} 篇文章</h2>
  <PostList :posts="filtered" />
</template>
