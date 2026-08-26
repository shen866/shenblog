---
title: 博客
---

<script setup>
import { data as posts } from '../data/posts.data.js'
const blogPosts = posts.filter((p) => p.url.startsWith('/blog/'))
</script>

<p class="page-summary">共 {{ blogPosts.length }} 篇文章</p>

<PostList :posts="blogPosts" />
