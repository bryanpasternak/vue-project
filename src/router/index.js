import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        // 根路径重定向到主页
        { path: '/', redirect: '/manager/home' },
        // 父路由（Manager.vue是布局容器）
        {
            path: '/manager',
            component: () => import('../views/Manager.vue'),
            children: [
                { path: '', meta: { title: '员工数据页面' }, component: () => import('../views/Employee.vue') },
                { path: 'home', meta: { title: '主页' }, component: () => import('../views/Home.vue') },
                { path: 'person', meta: { title: '个人信息' }, component: () => import('../views/Person.vue') },

                { path: 'employee', meta: { title: '员工数据页面' }, component: () => import('../views/Employee.vue') },
            ]
        },
        { path: '/login', name: 'Login', meta: { title: '登录页面' }, component: () => import('../views/Login.vue') },
        { path: '/register', name: 'Register', meta: { title: '注册页面' }, component: () => import('../views/Register.vue') }
        // // 404页面
        // { path: '/404', name: 'NotFound', meta: { title: '404找不到页面' }, component: () => import('../views/404.vue') },
        // // 未匹配路径重定向到404
        // { path: '/:pathMatch(.*)', redirect: '/404' }
    ]
})

// 路由跳转前设置页面标题
router.beforeEach((to, from, next) => {
    document.title = to.meta.title
    next() // 必须调用next()才能完成跳转
})

export default router