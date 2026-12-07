<script setup lang="ts">
import { useData } from 'vitepress'
import { computed } from 'vue'

const { frontmatter, page } = useData()
const categoryIsTag = computed(() =>
  page.value.relativePath.startsWith('notes/') &&
  frontmatter.value.tags?.includes(frontmatter.value.category)
)
const tags = computed(() => (frontmatter.value.tags ?? []).filter(
  (tag: string) => !categoryIsTag.value || tag !== frontmatter.value.category
))

const date = computed(() => {
  const d = frontmatter.value.date
  return d ? String(d).replace(/-/g, '/') : ''
})
</script>

<template>
  <div v-if="frontmatter.date" class="post-meta">
    <a v-if="categoryIsTag" class="post-meta-category"
      :href="`/tags/?tag=${encodeURIComponent(frontmatter.category)}`">{{ frontmatter.category }}</a>
    <span v-else-if="frontmatter.category" class="post-meta-category">{{ frontmatter.category }}</span>
    <time :datetime="frontmatter.date">{{ date }}</time>
    <div v-if="tags.length" class="post-meta-tags">
      <a
        v-for="tag in tags"
        :key="tag"
        :href="`/tags/?tag=${encodeURIComponent(tag)}`"
        class="post-meta-tag"
      >
        #{{ tag }}
      </a>
    </div>
  </div>
</template>
