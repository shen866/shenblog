---
aside: false
title: 笔记
---

<script setup>
import { data as posts } from '../.vitepress/theme/data/posts.data.js'
const notePosts = posts.filter((p) => p.url.startsWith('/notes/'))
</script>

<PageBanner
  title="笔记"
  :lead="`共 ${notePosts.length} 条笔记`"
/>

[《动手学深度学习》中文版](https://zh.d2l.ai/)


<PostList :posts="notePosts" />
