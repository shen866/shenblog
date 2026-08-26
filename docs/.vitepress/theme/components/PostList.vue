<script setup lang="ts">
interface Post {
  url: string
  frontmatter: {
    title: string
    date: string
    category?: string
    tags?: string[]
    description?: string
  }
}

defineProps<{ posts: Post[] }>()

function formatDate(d?: string) {
  if (!d) return ''
  const [y, m, day] = d.split('-').map(Number)
  return `${y}年${m}月${day}日`
}
</script>

<template>
  <div class="post-list">
    <a v-for="post in posts" :key="post.url" :href="post.url" class="post-card">
      <div class="post-card-header">
        <time :datetime="post.frontmatter.date">{{ formatDate(post.frontmatter.date) }}</time>
        <span v-if="post.frontmatter.category" class="post-card-category">
          {{ post.frontmatter.category }}
        </span>
      </div>
      <h2 class="post-card-title">{{ post.frontmatter.title }}</h2>
      <p v-if="post.frontmatter.description" class="post-card-desc">
        {{ post.frontmatter.description }}
      </p>
      <div v-if="post.frontmatter.tags?.length" class="post-card-tags">
        <span v-for="tag in post.frontmatter.tags" :key="tag" class="post-card-tag">
          #{{ tag }}
        </span>
      </div>
    </a>
  </div>
</template>
