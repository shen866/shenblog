<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

// 个人博客首页 Banner —— 现代简约深空渐变风格
// 灵感来源：banner 设计文档（方案 A · 纯 CSS 实现）
// 品牌：shen 的博客  标语：探索 · 创造 · 分享

let observer: IntersectionObserver | null = null

onMounted(() => {
  const banner = document.querySelector('.blog-banner')
  if (!banner) return

  // 读取导航高度，用于判断 banner 是否仍覆盖在导航下方
  const navHeight = parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue('--vp-nav-height') || '64'
  )

  observer = new IntersectionObserver(
    ([entry]) => {
      document.body.classList.toggle('has-dark-hero', entry.isIntersecting)
    },
    {
      rootMargin: `-${navHeight}px 0px 0px 0px`,
      threshold: 0,
    }
  )

  observer.observe(banner)
  // 初始状态：banner 在首屏，直接加上深色导航样式
  document.body.classList.add('has-dark-hero')
})

onUnmounted(() => {
  observer?.disconnect()
  document.body.classList.remove('has-dark-hero')
})
</script>

<template>
  <section class="blog-banner" aria-label="shen 的博客 banner">
    <div class="grid-overlay" aria-hidden="true"></div>
    <div class="deco-circle c1" aria-hidden="true"></div>
    <div class="deco-circle c2" aria-hidden="true"></div>
    <span class="particle p1" aria-hidden="true"></span>
    <span class="particle p2" aria-hidden="true"></span>
    <span class="particle p3" aria-hidden="true"></span>
    <span class="particle p4" aria-hidden="true"></span>
    <span class="particle p5" aria-hidden="true"></span>

    <div class="content">
      <h1 class="brand">shen 的博客</h1>
      <div class="accent-line" aria-hidden="true"></div>
      <p class="tagline">探索 · 创造 · 分享</p>
    </div>
  </section>
</template>

<style scoped>
/* ========== 个人博客 Banner ========== */
.blog-banner {
  --banner-h: 600px;
  --banner-h-mobile: 360px;

  position: relative;
  width: 100%;
  height: calc(var(--banner-h) + var(--vp-nav-height));
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(90deg, #0f172a 0%, #1e3a8a 50%, #3730a3 100%);
  isolation: isolate;
  font-family: 'Inter', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  margin-top: calc(-1 * var(--vp-nav-height));
  /* 不要额外 padding-top；内容在整个 banner 区域（含导航覆盖区）垂直居中 */
}

/* 双侧光晕 */
.blog-banner::before,
.blog-banner::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  filter: blur(0);
  pointer-events: none;
  z-index: 1;
}
.blog-banner::before {
  top: -50px;
  left: -150px;
  width: 700px;
  height: 700px;
  background: radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, rgba(59, 130, 246, 0) 70%);
}
.blog-banner::after {
  top: 50px;
  right: -50px;
  width: 600px;
  height: 600px;
  background: radial-gradient(circle, rgba(129, 140, 248, 0.25) 0%, rgba(129, 140, 248, 0) 70%);
}

/* 网格点阵纹理 */
.blog-banner .grid-overlay {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle, rgba(255, 255, 255, 0.08) 1px, transparent 1.5px);
  background-size: 40px 40px;
  background-position: 0 0;
  pointer-events: none;
  z-index: 2;
}

/* 装饰圆环 */
.blog-banner .deco-circle {
  position: absolute;
  border: 1px solid rgba(96, 165, 250, 0.15);
  border-radius: 50%;
  pointer-events: none;
  z-index: 2;
}
.blog-banner .deco-circle.c1 {
  width: 120px;
  height: 120px;
  bottom: 100px;
  left: 140px;
  border-color: rgba(96, 165, 250, 0.18);
}
.blog-banner .deco-circle.c2 {
  width: 80px;
  height: 80px;
  top: 80px;
  right: 140px;
  border-color: rgba(129, 140, 248, 0.22);
}

/* 粒子 */
.blog-banner .particle {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  z-index: 2;
}
.blog-banner .particle.p1 {
  top: 130px;
  left: 220px;
  width: 8px;
  height: 8px;
  background: #60a5fa;
  opacity: 0.6;
}
.blog-banner .particle.p2 {
  top: 200px;
  right: 220px;
  width: 5px;
  height: 5px;
  background: #818cf8;
  opacity: 0.5;
}
.blog-banner .particle.p3 {
  bottom: 150px;
  left: 320px;
  width: 6px;
  height: 6px;
  background: #60a5fa;
  opacity: 0.4;
}
.blog-banner .particle.p4 {
  bottom: 180px;
  right: 320px;
  width: 10px;
  height: 10px;
  background: #818cf8;
  opacity: 0.3;
}
.blog-banner .particle.p5 {
  top: 80px;
  left: 50%;
  width: 4px;
  height: 4px;
  background: #93c5fd;
  opacity: 0.5;
  transform: translateX(-50%);
}

/* 中心内容 */
.blog-banner .content {
  position: relative;
  z-index: 3;
  text-align: center;
  color: #ffffff;
  padding: 0 24px;
}

.blog-banner .brand {
  font-size: 80px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.1;
  margin: 0;
  text-shadow: 0 0 40px rgba(59, 130, 246, 0.35);
  animation: fade-up 0.9s ease-out both;
  /* 覆盖 VitePress 默认 h1 样式 */
  border: none;
  padding: 0;
}

.blog-banner .accent-line {
  width: 60px;
  height: 3px;
  margin: 28px auto;
  border-radius: 2px;
  background: linear-gradient(90deg, #60a5fa 0%, #818cf8 100%);
  animation: fade-up 1.1s ease-out both;
}

.blog-banner .tagline {
  font-size: 32px;
  font-weight: 400;
  color: #93c5fd;
  letter-spacing: 0.04em;
  margin: 0;
  animation: fade-up 1.3s ease-out both;
}

@keyframes fade-up {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ========== 响应式：移动端 ========== */
@media (max-width: 768px) {
  .blog-banner {
    --banner-h: var(--banner-h-mobile);
  }
  .blog-banner .brand {
    font-size: 40px;
  }
  .blog-banner .tagline {
    font-size: 18px;
  }
  .blog-banner .accent-line {
    width: 44px;
    margin: 18px auto;
  }
  .blog-banner .deco-circle.c1 {
    width: 70px;
    height: 70px;
    bottom: 50px;
    left: 20px;
  }
  .blog-banner .deco-circle.c2 {
    width: 50px;
    height: 50px;
    top: 40px;
    right: 20px;
  }
  .blog-banner .particle.p3,
  .blog-banner .particle.p4 {
    display: none;
  }
}

/* 性能优化：减少动画 */
@media (prefers-reduced-motion: reduce) {
  .blog-banner .brand,
  .blog-banner .accent-line,
  .blog-banner .tagline {
    animation: none;
  }
}
</style>
