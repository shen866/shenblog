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

defineProps<{ posts: Post[]; compact?: boolean }>()

function formatDate(d?: string) {
  return d ? d.replace(/-/g, '/') : ''
}
</script>

<template>
  <div class="post-grid" :class="{ compact }">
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
      <span v-if="!compact" class="post-card-more">Continue reading →</span>
    </a>
  </div>
</template>

<style scoped>
.post-grid.compact {
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
  gap: 0.75rem;
}
.compact .post-card {
  padding: 0.85rem 1rem;
  border-radius: 0.875rem;
  text-decoration: none;
}
.compact .post-card-meta {
  margin-bottom: 0.4rem;
  letter-spacing: 0.03em;
}
.compact .post-pill { padding: 0.1rem 0.5rem; }
.compact .post-card-title {
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 1.1rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
.compact .post-card-desc {
  flex: none;
  margin: 0.35rem 0 0;
  font-size: 0.85rem;
  line-height: 1.55;
  -webkit-line-clamp: 2;
}
</style>
