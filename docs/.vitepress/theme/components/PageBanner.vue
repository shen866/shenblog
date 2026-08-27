<script setup lang="ts">
// 列表页紧凑页头 —— 复用 HomeBanner 的设计语言：
// 深空蓝渐变 + 双侧光晕 + 网格点阵 + 粒子 + 渐变 accent-line
// 用于 Blog / Notes / Tags / Archives 四个列表页，保持全站风格统一

defineProps<{
  kicker?: string
  title: string
  lead?: string
}>()
</script>

<template>
  <header class="page-banner">
    <!-- 装饰层 -->
    <div class="pb-grid" aria-hidden="true"></div>
    <div class="pb-glow pb-glow-l" aria-hidden="true"></div>
    <div class="pb-glow pb-glow-r" aria-hidden="true"></div>
    <span class="pb-particle pb-p1" aria-hidden="true"></span>
    <span class="pb-particle pb-p2" aria-hidden="true"></span>
    <span class="pb-particle pb-p3" aria-hidden="true"></span>

    <!-- 内容层 -->
    <div class="pb-content">
      <p v-if="kicker" class="pb-kicker">{{ kicker }}</p>
      <h1 class="pb-title">{{ title }}</h1>
      <div class="pb-accent" aria-hidden="true"></div>
      <p v-if="lead" class="pb-lead">{{ lead }}</p>
    </div>
  </header>
</template>

<style scoped>
.page-banner {
  position: relative;
  overflow: hidden;
  margin-bottom: 2.5rem;
  padding: 3.5rem 1.5rem;
  border-radius: 1.5rem;
  text-align: center;
  isolation: isolate;
  background: linear-gradient(
    90deg,
    var(--banner-bg-1) 0%,
    var(--banner-bg-2) 50%,
    var(--banner-bg-3) 100%
  );
}

/* 双侧光晕 */
.pb-glow {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  z-index: 1;
}
.pb-glow-l {
  top: -120px;
  left: -120px;
  width: 380px;
  height: 380px;
  background: radial-gradient(
    circle,
    rgba(59, 130, 246, 0.3) 0%,
    rgba(59, 130, 246, 0) 70%
  );
}
.pb-glow-r {
  bottom: -140px;
  right: -100px;
  width: 340px;
  height: 340px;
  background: radial-gradient(
    circle,
    rgba(129, 140, 248, 0.25) 0%,
    rgba(129, 140, 248, 0) 70%
  );
}

/* 网格点阵纹理 */
.pb-grid {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(
    circle,
    var(--banner-grid-dot) 1px,
    transparent 1.5px
  );
  background-size: 40px 40px;
  pointer-events: none;
  z-index: 2;
}

/* 粒子 */
.pb-particle {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  z-index: 2;
}
.pb-p1 {
  top: 28px;
  left: 56px;
  width: 6px;
  height: 6px;
  background: var(--banner-accent-1);
  opacity: 0.55;
}
.pb-p2 {
  bottom: 32px;
  right: 72px;
  width: 8px;
  height: 8px;
  background: var(--banner-glow-indigo);
  opacity: 0.35;
}
.pb-p3 {
  top: 40px;
  right: 20%;
  width: 4px;
  height: 4px;
  background: var(--banner-text-dim);
  opacity: 0.5;
}

/* 内容层 */
.pb-content {
  position: relative;
  z-index: 3;
}

.pb-kicker {
  margin: 0 0 0.625rem;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--banner-text-dim);
}

.pb-title {
  margin: 0 0 0.875rem;
  font-family:
    'Noto Serif SC',
    'Songti SC',
    'SimSun',
    serif;
  font-size: 2.75rem;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.03em;
  color: var(--banner-text);
  text-shadow: 0 0 40px rgba(59, 130, 246, 0.35);
  /* 覆盖 .vp-doc h1 默认样式 */
  border-top: none;
  padding-top: 0;
  border-bottom: none;
  padding-bottom: 0;
}

.pb-title::after {
  /* 覆盖 styles/index.css 中 .vp-doc h1::after 的装饰线，改由 pb-accent 渲染 */
  content: none;
}

.pb-accent {
  width: 60px;
  height: 3px;
  margin: 0 auto 1rem;
  border-radius: 2px;
  background: linear-gradient(
    90deg,
    var(--banner-accent-1) 0%,
    var(--banner-accent-2) 100%
  );
}

.pb-lead {
  margin: 0 auto;
  max-width: 36rem;
  font-size: 0.9375rem;
  line-height: 1.7;
  color: var(--banner-text-dim);
}

/* 移动端 */
@media (max-width: 768px) {
  .page-banner {
    padding: 2.5rem 1.25rem;
    margin-bottom: 2rem;
  }

  .pb-title {
    font-size: 2rem;
  }

  .pb-p3 {
    display: none;
  }
}

/* 性能优化：减少动画（预留，当前无入场动效） */
@media (prefers-reduced-motion: reduce) {
  .page-banner * {
    animation: none !important;
    transition: none !important;
  }
}
</style>
