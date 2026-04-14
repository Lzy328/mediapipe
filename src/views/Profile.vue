<script setup lang="ts">
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

function handleLogout() {
  userStore.logout()
  window.location.href = '/login'
}
</script>

<template>
  <div class="profile-page">
    <section class="profile-hero">
      <div class="avatar-lg">{{ userStore.userInfo?.username?.[0].toUpperCase() || '?' }}</div>
      <h2>{{ userStore.userInfo?.username || '用户' }}</h2>
      <p>{{ userStore.userInfo?.email || '' }}</p>
      <span class="role-tag">开发者</span>
    </section>

    <div class="profile-grid">
      <div class="card">
        <h4>账户信息</h4>
        <div class="info-row"><span class="label">用户名</span><span class="value">{{ userStore.userInfo?.username || '-' }}</span></div>
        <div class="info-row"><span class="label">邮箱</span><span class="value">{{ userStore.userInfo?.email || '-' }}</span></div>
        <div class="info-row"><span class="label">注册时间</span><span class="value">{{ userStore.userInfo?.createdAt ? new Date(userStore.userInfo.createdAt).toLocaleDateString() : '-' }}</span></div>
      </div>

      <div class="card">
        <h4>使用统计</h4>
        <div class="info-row"><span class="label">人脸检测次数</span><span class="value">--</span></div>
        <div class="info-row"><span class="label">手势识别次数</span><span class="value">--</span></div>
        <div class="info-row"><span class="label">姿态追踪次数</span><span class="value">--</span></div>
      </div>

      <div class="card card-full">
        <h4>关于项目</h4>
        <p class="about-text">Vision Lab 是基于 Google MediaPipe 构建的 AI 视觉工作台，提供人脸检测、手势识别、姿态估计等能力。所有推理均在浏览器端通过 WebAssembly + WebGL 完成。</p>
        <div class="tech-stack">
          <span>Vite 6</span>
          <span>Vue 3.5</span>
          <span>TypeScript</span>
          <span>MediaPipe Tasks Vision</span>
          <span>Pinia</span>
          <span>Vue Router</span>
        </div>
      </div>
    </div>

    <button class="btn-danger" @click="handleLogout">退出登录</button>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.profile-page { max-width: 800px; margin: 0 auto; }

.profile-hero {
  text-align: center;
  padding: 40px 20px 32px;
}
.avatar-lg {
  width: 80px; height: 80px;
  border-radius: 22px;
  background: linear-gradient(135deg, $primary, $blue);
  display: inline-flex;
  align-items: center; justify-content: center;
  color: white;
  font-size: 34px;
  font-weight: 800;
  font-family: $font-display;
  margin-bottom: 16px;
  box-shadow: 0 12px 30px rgba($primary, 0.3);
}
.profile-hero h2 { @include font-heading(28px); margin-bottom: 4px; }
.profile-hero p { color: $text-muted; font-size: 14px; margin-bottom: 10px; }
.role-tag {
  display: inline-block;
  padding: 4px 14px;
  border-radius: $radius-sm;
  font-size: 12px;
  font-weight: 600;
  background: rgba($primary, 0.08);
  color: $primary;
  font-family: $font-mono;
}

.profile-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  margin-bottom: 28px;
}

.card {
  @include card-base;
  &--full { grid-column: 1 / -1; }
  h4 { @include font-heading(16px); margin-bottom: 16px; }
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #f3f3f6;
  font-size: 14px;

  &:last-child { border-bottom: none; }
  .label { color: $text-hint; font-family: $font-display; }
  .value { color: $text-primary; font-weight: 600; font-family: $font-mono; font-size: 13px; }
}

.about-text { color: $text-secondary; font-size: 14px; line-height: 1.7; margin-bottom: 16px; }
.tech-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  span {
    padding: 5px 12px;
    border-radius: $radius-sm;
    font-size: 12px;
    font-weight: 600;
    font-family: $font-mono;
    background: #f5f5fa;
    color: #555;
  }
}

.btn-danger {
  padding: 11px 28px;
  border: none;
  border-radius: $radius-md;
  background: linear-gradient(135deg, $accent-red, $accent-red-dark);
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: $font-display;
  transition: $transition-smooth;
  display: block;
  margin: 0 auto;

  &:hover { box-shadow: 0 6px 20px rgba($accent-red, 0.35); transform: translateY(-1px); }
}

@media (max-width: 640px) {
  .profile-grid { grid-template-columns: 1fr; }
  .card--full { grid-column: auto; }
}
</style>
