<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import { computed } from 'vue'
import HomeBanner from './HomeBanner.vue'
import PostMeta from './PostMeta.vue'
import { data as allPosts } from '../data/posts.data.js'

const { frontmatter } = useData()
const isHome = computed(() => frontmatter.value.layout === 'home')

// 最新 6 篇文章（按时间倒序，data loader 已排好）
const recentPosts = computed(() => allPosts.slice(0, 6))

// 统计：博客数 / 笔记数 / 标签数
const stats = computed(() => {
  const blogCount = allPosts.filter((p) => p.url.startsWith('/blog/')).length
  const noteCount = allPosts.filter((p) => p.url.startsWith('/notes/')).length
  const tagSet = new Set<string>()
  allPosts.forEach((p) => p.frontmatter.tags?.forEach((t) => tagSet.add(t)))
  return { blogCount, noteCount, tagCount: tagSet.size }
})

function formatDate(d?: string) {
  return d ? d.replace(/-/g, '/') : ''
}
</script>

<template>
  <DefaultTheme.Layout>
    <!-- 首页：在默认 hero 之前注入 banner + 自定义内容，并用 CSS 隐藏默认 hero/features -->
    <template v-if="isHome" #home-hero-before>
      <HomeBanner />

      <main class="home-main">
        <!-- 统计条 -->
        <section class="stats" aria-label="内容统计">
          <a class="stat-item" href="/blog/">
            <span class="stat-num">{{ stats.blogCount }}</span>
            <span class="stat-label">博客文章</span>
          </a>
          <a class="stat-item" href="/notes/">
            <span class="stat-num">{{ stats.noteCount }}</span>
            <span class="stat-label">学习笔记</span>
          </a>
          <a class="stat-item" href="/tags/">
            <span class="stat-num">{{ stats.tagCount }}</span>
            <span class="stat-label">标签</span>
          </a>
        </section>

        <!-- 最新文章 -->
        <section class="section">
          <div class="section-head">
            <p class="section-kicker">Latest</p>
            <h2 class="section-title">最新文章</h2>
            <p class="section-lead">这里记录前端技术沉淀与个人成长，欢迎留言交流</p>
          </div>

          <div class="post-grid">
            <a
              v-for="post in recentPosts"
              :key="post.url"
              :href="post.url"
              class="post-card"
            >
              <div class="post-card-meta">
                <span v-if="post.frontmatter.category" class="post-pill">
                  {{ post.frontmatter.category }}
                </span>
                <time :datetime="post.frontmatter.date">
                  {{ formatDate(post.frontmatter.date) }}
                </time>
              </div>
              <h3 class="post-card-title">{{ post.frontmatter.title }}</h3>
              <p v-if="post.frontmatter.description" class="post-card-desc">
                {{ post.frontmatter.description }}
              </p>
              <span class="post-card-more">继续阅读 →</span>
            </a>
          </div>

          <div class="section-foot">
            <a class="btn-link" href="/blog/">
              查看全部文章
              <span class="btn-arrow">→</span>
            </a>
          </div>
        </section>

        <!-- 快捷入口 -->
        <section class="section quick">
          <div class="section-head">
            <p class="section-kicker">Explore</p>
            <h2 class="section-title">快捷入口</h2>
          </div>
          <div class="quick-grid">
            <a class="quick-card" href="/notes/">
              <div class="quick-emoji">📓</div>
              <h3 class="quick-title">学习笔记</h3>
              <p class="quick-desc">系统整理前端知识点</p>
            </a>
            <a class="quick-card" href="/tags/">
              <div class="quick-emoji">🏷️</div>
              <h3 class="quick-title">标签云</h3>
              <p class="quick-desc">按主题快速检索文章</p>
            </a>
            <a class="quick-card" href="/archives/">
              <div class="quick-emoji">🗂️</div>
              <h3 class="quick-title">归档</h3>
              <p class="quick-desc">按时间线浏览所有内容</p>
            </a>
          </div>
        </section>
      </main>
    </template>

    <!-- 文章页：注入顶部 meta -->
    <template v-if="!isHome" #doc-top>
      <PostMeta />
    </template>
  </DefaultTheme.Layout>
</template>

<style scoped>
.home-main {
  max-width: 68rem;
  margin: 0 auto;
  padding: 4rem 1.5rem 6rem;
}

/* 统计条 */
.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 4rem;
  padding: 2rem 1.5rem;
  border-radius: 1.5rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s;
}
.stat-item:hover {
  transform: translateY(-2px);
}
.stat-item:hover .stat-num {
  background: linear-gradient(120deg, var(--vp-c-brand-1), var(--vp-c-brand-3));
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.stat-num {
  font-size: 2.5rem;
  font-weight: 800;
  font-family: 'Inter', sans-serif;
  line-height: 1;
  color: var(--vp-c-text-1);
  letter-spacing: -0.04em;
  transition: color 0.25s;
}

.stat-label {
  font-size: 0.8125rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--vp-c-text-2);
}

/* Section 标题 */
.section {
  margin-bottom: 4rem;
}
.section:last-child {
  margin-bottom: 0;
}

.section-head {
  text-align: center;
  margin-bottom: 2.5rem;
}

.section-kicker {
  margin: 0 0 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--vp-c-brand-1);
}

.section-title {
  margin: 0 0 0.75rem;
  font-family: 'Noto Serif SC', 'Songti SC', serif;
  font-size: 2rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
  border: none;
  padding: 0;
}

.section-lead {
  margin: 0 auto;
  max-width: 36rem;
  font-size: 0.9375rem;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

/* 文章卡片网格 */
.post-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
}
@media (min-width: 960px) {
  .post-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
  }
}

.post-card {
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 1.5rem;
  background: var(--vp-c-bg-soft);
  text-decoration: none;
  transition: border-color 0.25s, box-shadow 0.25s, transform 0.25s;
}
.post-card:hover {
  border-color: var(--vp-c-brand-2);
  box-shadow: 0 12px 32px -16px var(--vp-c-brand-soft);
  transform: translateY(-3px);
}

.post-card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
}

.post-pill {
  padding: 0.375rem 0.875rem;
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.post-card-title {
  margin: 0 0 0.75rem;
  font-family: 'Noto Serif SC', 'Songti SC', serif;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
}
.post-card:hover .post-card-title {
  color: var(--vp-c-brand-1);
}

.post-card-desc {
  flex: 1;
  margin: 0 0 1.5rem;
  font-size: 0.9rem;
  line-height: 1.75;
  color: var(--vp-c-text-2);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-card-more {
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--vp-c-brand-1);
}
.post-card:hover .post-card-more {
  text-decoration: underline;
  text-underline-offset: 4px;
}

/* Section 底部链接 */
.section-foot {
  text-align: center;
  margin-top: 2.5rem;
}

.btn-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: border-color 0.25s, color 0.25s, background 0.25s;
}
.btn-link:hover {
  border-color: var(--vp-c-brand-2);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}
.btn-arrow {
  transition: transform 0.25s;
}
.btn-link:hover .btn-arrow {
  transform: translateX(4px);
}

/* 快捷入口 */
.quick-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
}
@media (min-width: 768px) {
  .quick-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 1.5rem;
  }
}

.quick-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 2rem 1.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 1.5rem;
  background: var(--vp-c-bg-soft);
  text-decoration: none;
  transition: border-color 0.25s, transform 0.25s, box-shadow 0.25s;
}
.quick-card:hover {
  border-color: var(--vp-c-brand-2);
  transform: translateY(-3px);
  box-shadow: 0 12px 32px -16px var(--vp-c-brand-soft);
}

.quick-emoji {
  font-size: 2.5rem;
  line-height: 1;
  margin-bottom: 1rem;
}

.quick-title {
  margin: 0 0 0.375rem;
  font-family: 'Noto Serif SC', 'Songti SC', serif;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
  border: none;
  padding: 0;
}
.quick-card:hover .quick-title {
  color: var(--vp-c-brand-1);
}

.quick-desc {
  margin: 0;
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
}

/* 移动端 */
@media (max-width: 768px) {
  .home-main {
    padding: 2.5rem 1rem 4rem;
  }
  .stats {
    padding: 1.5rem 1rem;
    margin-bottom: 2.5rem;
  }
  .stat-num {
    font-size: 2rem;
  }
  .section {
    margin-bottom: 2.5rem;
  }
  .section-title {
    font-size: 1.625rem;
  }
}
</style>
