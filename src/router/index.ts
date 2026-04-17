import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', requiresAuth: false },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { title: '注册', requiresAuth: false },
  },
  {
    path: '/',
    component: () => import('@/components/layout/AppLayout.vue'),
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '控制台', icon: 'Monitor' },
      },
      {
        path: 'face-detect',
        name: 'FaceDetect',
        component: () => import('@/views/FaceDetect.vue'),
        meta: { title: '人脸检测', icon: 'ScanFace' },
      },
      {
        path: 'gesture',
        name: 'Gesture',
        component: () => import('@/views/Gesture.vue'),
        meta: { title: '手势识别', icon: 'Hand' },
      },
      {
        path: 'pose',
        name: 'Pose',
        component: () => import('@/views/Pose.vue'),
        meta: { title: '姿态估计', icon: 'User' },
      },
      {
        path: 'bracelet',
        name: 'Bracelet',
        component: () => import('@/views/bracelet.vue'),
        meta: { title: '手串定制', icon: 'MagicStick' },
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/Profile.vue'),
        meta: { title: '个人中心', icon: 'Avatar' },
      },
    ],
  },
  {
    path: '/fullScreen',
    name: 'FullScreen',
    component: () => import('@/views/fullScreen/index.vue'),
    meta: { title: '全屏', requiresAuth: false },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
