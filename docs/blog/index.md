---
aside: false
title: 博客
---

<script setup>
import { data as posts } from '../.vitepress/theme/data/posts.data.js'
const blogPosts = posts.filter((p) => p.url.startsWith('/blog/'))
</script>

<PageBanner
  title="博客文章"
  :lead="`共 ${blogPosts.length} 篇文章`"
/>

<PostList compact :posts="blogPosts" />
