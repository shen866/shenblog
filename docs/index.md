---
layout: home

hero:
  name: shen 的博客
  text: 一个前端程序员的个人博客
  tagline: 记录个人成长与前端技术 · 工程化 · AI Coding · Vue · JavaScript · 网络
  image:
    src: /Logo.png
    alt: shen 的博客
  actions:
    - theme: brand
      text: 浏览博客
      link: /blog/
    - theme: alt
      text: 阅读笔记
      link: /notes/
    - theme: alt
      text: 按标签找
      link: /tags/
---

<script setup>
import { data as posts } from './data/posts.data.js'
const latest = posts.slice(0, 6)
</script>

## 最新文章

<PostList :posts="latest" />

<div class="more-link">

[查看全部 {{ posts.length }} 篇文章 →](/blog/)

</div>

<style scoped>
.more-link {
  margin-top: 1.5rem;
  text-align: center;
}
.more-link a {
  display: inline-block;
  padding: 0.5rem 1.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
  transition: border-color 0.2s, color 0.2s;
}
.more-link a:hover {
  border-color: var(--vp-c-brand-2);
  color: var(--vp-c-brand-1);
}
</style>
