<script setup lang="ts">
import { useData } from 'vitepress'
import { computed } from 'vue'

const { frontmatter } = useData()

const date = computed(() => {
  const d = frontmatter.value.date
  if (!d) return ''
  const [y, m, day] = String(d).split('-').map(Number)
  return `${y}年${m}月${day}日`
})
</script>

<template>
  <div v-if="frontmatter.date" class="post-meta">
    <span>发布于 {{ date }}</span>
    <span v-if="frontmatter.category" class="post-meta-category">{{ frontmatter.category }}</span>
    <div v-if="frontmatter.tags?.length" class="post-meta-tags">
      <a
        v-for="tag in frontmatter.tags"
        :key="tag"
        :href="`/tags/?tag=${encodeURIComponent(tag)}`"
        class="post-meta-tag"
      >
        #{{ tag }}
      </a>
    </div>
  </div>
</template>
