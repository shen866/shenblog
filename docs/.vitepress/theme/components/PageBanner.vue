<script setup lang="ts">
defineProps<{ title: string; lead?: string }>()
</script>

<template>
  <header class="collection-head">
    <h1>{{ title }}</h1>
    <p v-if="lead">{{ lead }}</p>
  </header>
</template>
