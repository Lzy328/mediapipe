import type { Router } from 'vue-router'
import { useUserStore } from '@/stores/user'

export function setupRouterGuards(router: Router) {
  router.beforeEach((to, _from, next) => {
    document.title = `${to.meta.title || 'MediaPipe'} - Vision Studio`

    const userStore = useUserStore()
    const isAuthenticated = userStore.isLoggedIn

    if (to.meta.requiresAuth !== false && !isAuthenticated) {
      next({ path: '/login', query: { redirect: to.fullPath } })
    } else if (to.path === '/login' && isAuthenticated) {
      next({ path: '/' })
    } else {
      next()
    }
  })
}
