---
title: 博客
---

<script setup>
import { data as posts } from '../data/posts.data.js'
const blogPosts = posts.filter((p) => p.url.startsWith('/blog/'))
</script>

<div class="page-header">
  <p class="page-kicker">Journal</p>
  <h1 class="page-display-title">Blog</h1>
  <p class="page-lead">共 {{ blogPosts.length }} 篇文章，记录前端技术与个人成长</p>
</div>

<PostList :posts="blogPosts" />
