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
  return d ? d.replace(/-/g, '/') : ''
}
</script>

<template>
  <div class="post-grid">
    <a v-for="post in posts" :key="post.url" :href="post.url" class="post-card">
      <div class="post-card-meta">
        <span v-if="post.frontmatter.category" class="post-pill">
          {{ post.frontmatter.category }}
        </span>
        <time :datetime="post.frontmatter.date">{{ formatDate(post.frontmatter.date) }}</time>
      </div>
      <h2 class="post-card-title">{{ post.frontmatter.title }}</h2>
      <p v-if="post.frontmatter.description" class="post-card-desc">
        {{ post.frontmatter.description }}
      </p>
      <span class="post-card-more">Continue reading →</span>
    </a>
  </div>
</template>
