<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, ref, watch } from 'vue'
import PostMeta from './PostMeta.vue'
import ReadingLinks from './ReadingLinks.vue'

const { page, frontmatter } = useData()
const isNote = computed(() => page.value.relativePath.startsWith('notes/'))
const chapterLabel = computed(() => isNote.value ? '章节目录' : '本文章节')
const seriesLabel = computed(() => isNote.value ? '笔记目录' : '同系列目录')
const expanded = ref('')
function closeOnLink(event: MouseEvent) {
  if (event.target instanceof Element && event.target.closest('a')) expanded.value = ''
}
watch(() => page.value.relativePath, () => { expanded.value = '' })
</script>

<template>
  <div class="reading-grid">
    <nav v-if="page.headers.length" class="chapters reading-nav" :aria-label="chapterLabel">
      <h2>{{ chapterLabel }}</h2>
      <button :aria-expanded="expanded === 'chapters'" @click="expanded = expanded === 'chapters' ? '' : 'chapters'">{{ chapterLabel }}</button>
      <div :class="{ expanded: expanded === 'chapters' }" @click="closeOnLink">
        <ReadingLinks :entries="page.headers" current="" />
      </div>
    </nav>
    <main class="reading-body">
      <PostMeta />
      <Content class="vp-doc" />
    </main>
    <nav class="series reading-nav" :aria-label="seriesLabel">
      <h2>{{ isNote ? seriesLabel : frontmatter.readingSeries.text }}</h2>
      <button :aria-expanded="expanded === 'series'" @click="expanded = expanded === 'series' ? '' : 'series'">{{ seriesLabel }}</button>
      <div :class="{ expanded: expanded === 'series' }">
        <ReadingLinks :entries="frontmatter.readingSeries.items" :current="'/' + page.relativePath.replace(/\.md$/, '')" />
      </div>
    </nav>
  </div>
</template>

<style>
.Layout:has(.reading-grid) .VPLocalNav { display: none; }
.reading-grid {
  display: grid;
  grid-template-columns: minmax(150px, 200px) minmax(0, 688px) minmax(170px, 220px);
  justify-content: center;
  gap: clamp(18px, 2.6vw, 40px);
  padding: 44px 24px 96px;
}
.reading-body { grid-column: 2; grid-row: 1; min-width: 0; }
.reading-nav {
  position: sticky;
  top: calc(var(--vp-nav-height) + 18px);
  align-self: start;
  max-height: calc(100dvh - var(--vp-nav-height) - 40px);
  overflow: auto;
  font-size: 13px;
  line-height: 1.6;
}
.chapters { grid-column: 1; grid-row: 1; }
.series { grid-column: 3; grid-row: 1; }
.reading-nav h2, .reading-nav button { font-weight: 600; margin-bottom: 10px; }
.reading-nav button { display: none; }
.reading-nav ul ul { padding-left: 12px; border-left: 1px solid var(--vp-c-divider); }
.reading-nav a { display: block; padding: 4px 0; color: var(--vp-c-text-2); overflow-wrap: anywhere; }
.reading-nav a:hover, .reading-nav a[aria-current] { color: var(--vp-c-brand-1); }
.reading-nav a[aria-current] { font-weight: 600; }
@media (max-width: 959px) {
  .reading-grid { display: flex; flex-direction: column; gap: 8px; max-width: 744px; margin: auto; padding: 24px 20px 64px; }
  .reading-body { order: 2; width: 100%; margin-top: 14px; }
  .reading-nav { position: static; width: 100%; max-height: none; border-bottom: 1px solid var(--vp-c-divider); }
  .reading-nav h2, .reading-nav > div { display: none; }
  .reading-nav button { display: block; width: 100%; text-align: left; margin: 0; padding: 8px 0; }
  .reading-nav button::after { content: '▾'; float: right; }
  .reading-nav > .expanded { display: block; max-height: 45vh; overflow: auto; padding-bottom: 10px; }
}
</style>
