<script setup lang="ts">
interface Entry {
  text?: string
  title?: string
  link: string
  items?: Entry[]
  children?: Entry[]
}
defineProps<{ entries: Entry[]; current: string }>()
</script>

<template>
  <ul>
    <li v-for="entry in entries" :key="entry.link">
      <a :href="entry.link" :aria-current="entry.link === current ? 'page' : undefined">
        {{ entry.text ?? entry.title }}
      </a>
      <ReadingLinks v-if="(entry.items ?? entry.children)?.length"
        :entries="(entry.items ?? entry.children)!" :current="current" />
    </li>
  </ul>
</template>
