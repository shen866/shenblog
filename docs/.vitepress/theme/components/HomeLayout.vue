<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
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
      <div class="journal">
        <header class="masthead">
          <h1>shen 的博客</h1>
          <p>前端开发、工程实践与人工智能笔记</p>
        </header>
        <section v-if="articles.length" class="featured">
          <div class="feature-label">最新文章</div>
          <a :href="articles[0].url">
            <h2>{{ articles[0].frontmatter.title }}</h2>
            <p v-if="articles[0].frontmatter.description">{{ articles[0].frontmatter.description }}</p>
            <time :datetime="articles[0].frontmatter.date">{{ articles[0].frontmatter.date }}</time>
          </a>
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
