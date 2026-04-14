<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const form = ref({ username: '', password: '' })
const loading = ref(false)
const error = ref('')

async function handleLogin() {
  if (!form.value.username || !form.value.password) {
    error.value = '请输入用户名和密码'
    return
  }
  loading.value = true
  error.value = ''
  try {
    await userStore.login(form.value.username, form.value.password)
    const redirect = (router.currentRoute.value.query.redirect as string) || '/'
    router.push(redirect)
  } catch (e) {
    error.value = '登录失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-bg">
      <div class="grid-pattern"></div>
      <div class="gradient-orb gradient-orb-1"></div>
      <div class="gradient-orb gradient-orb-2"></div>
    </div>

    <div class="login-container">
      <div class="login-brand">
        <svg width="48" height="48" viewBox="0 0 36 36" fill="none">
          <rect width="36" height="36" rx="10" fill="url(#lg)" />
          <path d="M9 18L15 24L27 12" stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          <defs><linearGradient id="lg" x1="0" y1="0" x2="36" y2="36"><stop stop-color="#6C63FF"/><stop offset="1" stop-color="#3B82F6"/></linearGradient></defs>
        </svg>
        <h1>Vision<span class="accent">Lab</span></h1>
        <p>AI 视觉智能工作台</p>
      </div>

      <form class="login-form" @submit.prevent="handleLogin">
        <h2>欢迎回来</h2>
        <p class="subtitle">登录以继续使用 MediaPipe 功能</p>

        <div v-if="error" class="error-msg">{{ error }}</div>

        <div class="field-group">
          <label>用户名</label>
          <div class="input-wrap">
            <svg class="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M5 21a8 8 0 0114 0"/></svg>
            <input v-model="form.username" type="text" placeholder="输入用户名" autocomplete="username" />
          </div>
        </div>

        <div class="field-group">
          <label>密码</label>
          <div class="input-wrap">
            <svg class="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
            <input v-model="form.password" type="password" placeholder="输入密码" autocomplete="current-password" />
          </div>
        </div>

        <button class="btn-primary" type="submit" :disabled="loading">
          {{ loading ? '登录中...' : '登 录' }}
        </button>

        <p class="switch-link">
          还没有账号？<router-link to="/register">立即注册</router-link>
        </p>
      </form>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.login-page {
  position: relative;
  min-height: 100vh;
  @include flex-center;
  overflow: hidden;
}

.login-bg {
  position: absolute;
  inset: 0;
  background: #0a0a1a;
}
.grid-pattern {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba($primary, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba($primary, 0.05) 1px, transparent 1px);
  background-size: 60px 60px;
}
.gradient-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);

  &-1 {
    width: 500px; height: 500px;
    top: -120px; right: -80px;
    background: radial-gradient(circle, rgba($primary, 0.35), transparent 70%);
  }
  &-2 {
    width: 400px; height: 400px;
    bottom: -100px; left: -60px;
    background: radial-gradient(circle, rgba($blue, 0.28), transparent 70%);
  }
}

.login-container {
  position: relative;
  z-index: 10;
  display: flex;
  gap: 56px;
  align-items: center;
  padding: 40px;
}

.login-brand {
  h1 {
    font-family: $font-display;
    font-size: 42px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -1px;
  }

  p {
    color: rgba(255, 255, 255, 0.5);
    font-size: 15px;
    margin-top: 8px;
    font-family: $font-display;
  }
}

.accent {
  background: linear-gradient(135deg, $primary, $cyan);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.login-form {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(30px);
  border-radius: $radius-24;
  padding: 40px 36px;
  width: 380px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: $shadow-modal;

  h2 {
    @include font-heading(26px);
    margin-bottom: 4px;
  }
}

.subtitle { color: $text-secondary; font-size: 14px; margin-bottom: 28px; }

.field-group { margin-bottom: 20px; }
.field-group label { @include font-label; }
.input-wrap { position: relative; }
.input-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: #aaa;
  pointer-events: none;
}
.input-wrap input { @include input-base; padding-left: 42px; }

.error-msg {
  background: #fef2f2;
  color: $accent-red-dark;
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 13px;
  margin-bottom: 16px;
  border: 1px solid #fecaca;
}

.btn-primary {
  width: 100%;
  padding: 13px;
  border: none;
  border-radius: $radius-md;
  background: linear-gradient(135deg, $primary, $primary-dark);
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  font-family: $font-display;
  transition: $transition-smooth;
  letter-spacing: 0.5px;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 8px 25px rgba($primary, 0.4);
  }
  &:disabled { opacity: 0.65; cursor: not-allowed; }
}

.switch-link {
  text-align: center;
  margin-top: 22px;
  font-size: 13px;
  color: $text-muted;

  a { color: $primary; font-weight: 600; text-decoration: none; &:hover { text-decoration: underline; } }
}

@media (max-width: 860px) {
  .login-container {
    flex-direction: column-reverse;
    gap: 32px;
    padding: 24px;
  }
  .login-brand { text-align: center; }
  .login-brand h1 { font-size: 32px; }
  .login-form { width: 100%; max-width: 380px; padding: 32px 24px; }
}
</style>
