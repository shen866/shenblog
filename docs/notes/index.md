---
title: 笔记
---

<script setup>
import { data as posts } from '../data/posts.data.js'
const notePosts = posts.filter((p) => p.url.startsWith('/notes/'))
</script>

<div class="page-header">
  <p class="page-kicker">Notes</p>
  <h1 class="page-display-title">Notes</h1>
  <p class="page-lead">共 {{ notePosts.length }} 条笔记，工具用法与速查备忘</p>
</div>

<PostList :posts="notePosts" />
