<script setup lang="ts">
import { useData } from 'vitepress'
import { computed } from 'vue'

const { frontmatter, page } = useData()
const date = computed(() => {
  const d = frontmatter.value.date
  return d ? String(d).replace(/-/g, '/') : ''
})
</script>

<template>
  <div v-if="frontmatter.date" class="post-meta">
    <span v-if="frontmatter.category && !page.relativePath.startsWith('notes/')" class="post-meta-category">{{ frontmatter.category }}</span>
    <time :datetime="frontmatter.date">{{ date }}</time>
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
