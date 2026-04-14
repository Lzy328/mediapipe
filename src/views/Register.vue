<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const form = ref({ username: '', password: '', email: '' })
const loading = ref(false)

function handleRegister() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    router.push('/login')
  }, 800)
}
</script>

<template>
  <div class="register-page">
    <div class="reg-bg">
      <div class="grid-pattern"></div>
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
    </div>

    <div class="reg-container">
      <form class="reg-form" @submit.prevent="handleRegister">
        <h2>创建账号</h2>
        <p class="sub">开始使用 AI 视觉能力</p>

        <div class="fg">
          <label>用户名</label>
          <input v-model="form.username" type="text" placeholder="设置用户名" required />
        </div>
        <div class="fg">
          <label>邮箱（可选）</label>
          <input v-model="form.email" type="email" placeholder="your@email.com" />
        </div>
        <div class="fg">
          <label>密码</label>
          <input v-model="form.password" type="password" placeholder="设置密码" required />
        </div>

        <button class="btn-reg" type="submit" :disabled="loading">
          {{ loading ? '创建中...' : '立即注册' }}
        </button>

        <p class="sw">已有账号？<router-link to="/login">去登录</router-link></p>
      </form>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.register-page {
  position: relative;
  min-height: 100vh;
  @include flex-center;
  overflow: hidden;
  background: #0a0a1a;
}

.reg-bg { position: absolute; inset: 0; }
.grid-pattern {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba($primary, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba($primary, 0.04) 1px, transparent 1px);
  background-size: 50px 50px;
}
.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);

  &-1 {
    width: 450px; height: 450px;
    top: -150px; right: -100px;
    background: radial-gradient(circle, rgba($primary, 0.3), transparent 70%);
  }
  &-2 {
    width: 350px; height: 350px;
    bottom: -80px; left: -40px;
    background: radial-gradient(circle, rgba($cyan, 0.2), transparent 70%);
  }
}

.reg-container { position: relative; z-index: 10; }

.reg-form {
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(30px);
  border-radius: $radius-24;
  padding: 40px 34px;
  width: 400px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: $shadow-modal;

  h2 { @include font-heading(26px); margin-bottom: 4px; }
  .sub { color: $text-secondary; font-size: 14px; margin-bottom: 26px; }
}

.fg { margin-bottom: 18px; }
.fg label { @include font-label; }
.fg input { @include input-base; }

.btn-reg {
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
  margin-top: 8px;
  letter-spacing: 0.3px;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 8px 25px rgba($primary, 0.4);
  }
  &:disabled { opacity: 0.65; cursor: not-allowed; }
}

.sw {
  text-align: center;
  margin-top: 20px;
  font-size: 13px;
  color: $text-hint;

  a { color: $primary; font-weight: 600; text-decoration: none; &:hover { text-decoration: underline; } }
}

@media (max-width: $breakpoint-sm) {
  .reg-form { width: calc(100vw - 32px); padding: 32px 20px; }
}
</style>
