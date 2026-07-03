import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/Login.vue'),
      meta: { title: '登录' },
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('@/views/Register.vue'),
      meta: { title: '注册' },
    },
    {
      path: '/',
      redirect: '/score-entry',
    },
    {
      path: '/score-entry',
      name: 'ScoreEntry',
      component: () => import('@/views/ScoreEntry.vue'),
      meta: { title: '成绩录入', step: 1, navTab: 'home', requiresAuth: true },
    },
    {
      path: '/rank-result',
      name: 'RankResult',
      component: () => import('@/views/RankResult.vue'),
      meta: { title: '排名定位', step: 2, navTab: 'home', requiresAuth: true },
    },
    {
      path: '/preferences',
      name: 'PreferenceSettings',
      component: () => import('@/views/PreferenceSettings.vue'),
      meta: { title: '偏好设置', step: 3, navTab: 'scheme', requiresAuth: true },
    },
    {
      path: '/scheme',
      name: 'SchemeGeneration',
      component: () => import('@/views/SchemeGeneration.vue'),
      meta: { title: '我的方案', step: 4, navTab: 'scheme', requiresAuth: true },
    },
    {
      path: '/validation',
      name: 'SchemeValidation',
      component: () => import('@/views/SchemeValidation.vue'),
      meta: { title: '方案校验', step: 4, navTab: 'validation', requiresAuth: true },
    },
    {
      path: '/mine',
      name: 'Mine',
      component: () => import('@/views/Mine.vue'),
      meta: { title: '我的', navTab: 'mine', requiresAuth: true },
    },
  ],
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - 智愿App` : '智愿App'
  
  // 检查是否需要登录
  if (to.meta.requiresAuth) {
    const token = localStorage.getItem('token')
    if (!token) {
      next('/login')
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router
