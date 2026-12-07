<script setup lang="ts">
import { ref, watch } from 'vue'

interface Entry {
  text?: string
  title?: string
  link: string
  items?: Entry[]
  children?: Entry[]
}

const props = defineProps<{ entries: Entry[]; current: string }>()
const choices = ref(new Map<string, boolean>())

function children(entry: Entry) {
  return entry.items ?? entry.children ?? []
}

function onCurrentPath(entry: Entry): boolean {
  return entry.link === props.current || children(entry).some(onCurrentPath)
}

function isOpen(entry: Entry) {
  return choices.value.get(entry.link) ?? onCurrentPath(entry)
}

watch(() => [props.current, props.entries], () => choices.value.clear())
</script>

<template>
  <ul>
    <li v-for="entry in entries" :key="entry.link">
      <div class="entry-row">
        <a :href="entry.link" :aria-current="entry.link === current ? 'page' : undefined">
          {{ entry.text ?? entry.title }}
        </a>
        <button v-if="children(entry).length" class="branch-toggle" type="button"
          :aria-label="(isOpen(entry) ? '收起' : '展开') + (entry.text ?? entry.title)"
          :aria-expanded="isOpen(entry)" @click="choices.set(entry.link, !isOpen(entry))">
          <span aria-hidden="true">›</span>
        </button>
      </div>
      <ReadingLinks v-if="children(entry).length && isOpen(entry)"
        :entries="children(entry)" :current="current" />
    </li>
  </ul>
</template>

<style scoped>
.entry-row { display: flex; align-items: baseline; gap: 6px; }
.entry-row a { flex: 1; }
.reading-nav .entry-row .branch-toggle {
  display: inline-grid;
  place-items: center;
  flex: 0 0 28px;
  width: 28px;
  height: 28px;
  padding: 0;
  margin: 0;
  color: var(--vp-c-text-2);
  border-radius: 4px;
}
.branch-toggle:hover { background: var(--vp-c-bg-soft); }
.reading-nav .branch-toggle::after { content: none; }
.branch-toggle span { font: 20px/1 sans-serif; }
.branch-toggle[aria-expanded="true"] span { transform: rotate(90deg); }
</style>
