import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
// 1. 引入Element Plus核心和样式
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
// 2. 引入Element Plus图标（关键：补充这行导入）
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import axios from 'axios'


const app = createApp(App)

// 3. 注册所有图标（修复ElementPlusIconsVue未定义的问题）
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
}

// 4. 挂载路由和Element Plus
app.use(router)
app.use(ElementPlus)
app.config.globalProperties.$http = axios
app.mount('#app')
