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
  <ul class="journal-list">
    <li v-for="post in posts" :key="post.url">
      <a :href="post.url">
        <span>{{ post.frontmatter.title }}</span>
        <time :datetime="post.frontmatter.date">{{ formatDate(post.frontmatter.date) }}</time>
      </a>
    </li>
  </ul>
</template>
