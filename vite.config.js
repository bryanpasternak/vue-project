import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
// export default defineConfig({
//   plugins: [
//     vue(),
//     vueDevTools(),
//   ],
//   resolve: {
//     alias: {
//       '@': fileURLToPath(new URL('./src', import.meta.url))
//     },
//   },
// })


export default defineConfig({
    plugins: [vue()],
    server: {
        port: 5173,
        proxy: {

            // 关键！所有 /employee 开头的请求都转发到后端
            '/employee': {
                target: 'http://localhost:8080',  // ← 改成你的后端地址
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/employee/, '/employee')
            },
            '/loginPage': {
                target: 'http://localhost:8080',
                changeOrigin: true,
                // rewrite: (path) => path.replace(/^\/login/, '/login') // 可省略，原因见下文
            },
            '/registerPage': {
                target: 'http://localhost:8080',
                changeOrigin: true,
            }

        }
    }
})