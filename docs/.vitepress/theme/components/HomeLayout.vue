<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import HomeBanner from './HomeBanner.vue'
import PostMeta from './PostMeta.vue'
import PostList from './PostList.vue'
import { data as posts } from '../data/posts.data.js'

const { frontmatter } = useData()
const articles = posts.filter(post => post.url.startsWith('/blog/'))
const notes = posts.filter(post => post.url.startsWith('/notes/'))
</script>

<template>
  <DefaultTheme.Layout>
    <template v-if="frontmatter.layout === 'home'" #home-hero-before>
      <HomeBanner />
      <div class="journal">
        <section v-if="articles.length" class="featured">
          <h2>最新文章</h2>
          <PostList :posts="articles.slice(0, 1)" />
        </section>
        <div class="journal-columns">
          <section>
            <header><h2>博客文章</h2><a href="/blog/">全部文章 →</a></header>
            <PostList :posts="articles.slice(1, 6)" />
          </section>
          <section>
            <header><h2>最近笔记</h2><a href="/notes/">全部笔记 →</a></header>
            <PostList :posts="notes.slice(0, 5)" />
          </section>
        </div>
      </div>
    </template>
    <template #doc-before><PostMeta /></template>
  </DefaultTheme.Layout>
</template>

<style scoped>
.journal {
  width: min(100% - 40px, 68rem);
  margin: 0 auto;
  padding: clamp(28px, 5vw, 64px) 0;
}
.journal h2 {
  font: 700 1.5rem/1.5 'Noto Serif SC', 'Songti SC', serif;
}
.featured :deep(.post-grid), .journal-columns :deep(.post-grid) {
  grid-template-columns: 1fr;
}
.journal-columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2rem;
  margin-top: 2rem;
}
.journal-columns header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}
.journal-columns header a {
  color: var(--vp-c-brand-1);
  font-size: .875rem;
}
@media (max-width: 740px) {
  .journal-columns { grid-template-columns: 1fr; }
}
</style>
