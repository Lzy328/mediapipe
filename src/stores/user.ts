import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserInfo } from '@/api/types'
import request from '@/api/index'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(localStorage.getItem('token') || '')
  const userInfo = ref<UserInfo | null>(
    localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')!) : null
  )

  const isLoggedIn = computed(() => !!token.value)

  async function login(username: string, password: string) {
    // TODO: 替换为真实 API 调用
    // const res = await request.post('/auth/login', { username, password })
    const mockUserInfo: UserInfo = {
      id: 1,
      username,
      avatar: '',
      email: `${username}@example.com`,
      createdAt: new Date().toISOString(),
    }
    token.value = 'mock-jwt-token-' + Date.now()
    userInfo.value = mockUserInfo
    localStorage.setItem('token', token.value)
    localStorage.setItem('userInfo', JSON.stringify(mockUserInfo))
  }

  async function register(username: string, password: string) {
    // TODO: 替换为真实 API 调用
    console.log('注册:', username)
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  async function fetchUserInfo() {
    try {
      const res = await request.get<UserInfo>('/user/info')
      userInfo.value = res.data
      localStorage.setItem('userInfo', JSON.stringify(res.data))
    } catch {
      logout()
    }
  }

  return { token, userInfo, isLoggedIn, login, register, logout, fetchUserInfo }
})
