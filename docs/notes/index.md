---
title: 笔记
---

<script setup>
import { data as posts } from '../data/posts.data.js'
const notePosts = posts.filter((p) => p.url.startsWith('/notes/'))
</script>

<p class="page-summary">共 {{ notePosts.length }} 条笔记</p>

<PostList :posts="notePosts" />
