---
title: 博客
---

<script setup>
import { data as posts } from '../.vitepress/theme/data/posts.data.js'
const blogPosts = posts.filter((p) => p.url.startsWith('/blog/'))
</script>

<PageBanner
  kicker="Journal"
  title="Blog"
  :lead="`共 ${blogPosts.length} 篇文章，记录前端技术与个人成长`"
/>

<PostList :posts="blogPosts" />
