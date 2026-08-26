import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import PostList from './components/PostList.vue'
import PostMeta from './components/PostMeta.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'doc-top': () => h(PostMeta),
    }),
  enhanceApp: ({ app }) => {
    app.component('PostList', PostList)
  },
} satisfies Theme
