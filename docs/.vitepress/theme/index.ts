import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import HomeLayout from './components/HomeLayout.vue'
import ReadingPage from './components/ReadingPage.vue'
import PostList from './components/PostList.vue'
import PageBanner from './components/PageBanner.vue'
import './styles/index.css'

export default {
  extends: DefaultTheme,
  // 自定义 Layout：首页使用 HomeLayout（Banner + 最新文章），
  // 其他页面走默认 Layout 并注入文章页 meta
  Layout: () => h(HomeLayout),
  enhanceApp: ({ app }) => {
    app.component('ReadingPage', ReadingPage)
    app.component('PostList', PostList)
    app.component('PageBanner', PageBanner)
  },
} satisfies Theme
