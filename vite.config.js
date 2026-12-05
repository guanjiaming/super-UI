import { defineConfig } from 'vite'

// 组件库为原生 Web Components，无需框架插件；
// 示例页作为多页面入口，构建时一并输出。
export default defineConfig({
  server: {
    open: '/index.html'
  },
  build: {
    rollupOptions: {
      input: {
        index: 'index.html',
        button: 'example/button-test.html',
        scrollView: 'example/scroll-view-test.html',
        cell: 'example/cell-test.html',
        tag: 'example/tag-test.html'
      }
    }
  }
})
