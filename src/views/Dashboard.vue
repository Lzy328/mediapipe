<script setup lang="ts">
</script>

<template>
  <div class="dashboard">
    <section class="hero-section">
      <div class="hero-badge">MediaPipe Vision Studio</div>
      <h1 class="hero-title">AI 视觉<br/>智能工作台</h1>
      <p class="hero-desc">基于 Google MediaPipe 的实时人脸检测、手势识别与人体姿态估计</p>
    </section>

    <div class="cards-grid">
      <div class="feature-card card-face" @click="$router.push('/face-detect')">
        <div class="card-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="5"/><line x1="3" y1="4" x2="4" y2="4"/><line x1="20" y1="4" x2="21" y2="4"/><line x1="3" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="21" y2="12"/><path d="M7 21s2-3 5-3 5 3 5 3"/></svg>
        </div>
        <h3>人脸检测</h3>
        <p>BlazeFace 模型，实时检测视频中的人脸位置和边界框</p>
        <span class="card-action">开始检测 &rarr;</span>
      </div>

      <div class="feature-card card-gesture" @click="$router.push('/gesture')">
        <div class="card-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 11V6a2 2 0 00-2-2 2 2 0 00-2 2v1M14 10V4a2 2 0 00-2-2 2 2 0 00-2 2v2M10 10V6a2 2 0 00-2-2 2 2 0 00-2 2v8a8 8 0 0016 0v-3M8 13a2 2 0 01-2-2"/></svg>
        </div>
        <h3>手势识别</h3>
        <p>识别 21 个手部关键点，支持多种常见手势分类</p>
        <span class="card-action">开始识别 &rarr;</span>
      </div>

      <div class="feature-card card-pose" @click="$router.push('/pose')">
        <div class="card-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="5" r="3"/><line x1="12" y1="22" x2="12" y2="8"/><path d="M5 12H2a10 10 0 0020 0h-3"/></svg>
        </div>
        <h3>姿态估计</h3>
        <p>33 个身体关键点追踪，支持多人同时姿态检测</p>
        <span class="card-action">开始追踪 &rarr;</span>
      </div>
    </div>

    <section class="info-panel">
      <h2>技术栈</h2>
      <div class="tech-tags">
        <span class="tag">Vue 3.5</span>
        <span class="tag">TypeScript</span>
        <span class="tag">MediaPipe Tasks Vision</span>
        <span class="tag">WebGPU / WebGL</span>
        <span class="tag">WASM</span>
        <span class="tag">Pinia</span>
        <span class="tag">Vue Router</span>
      </div>
    </section>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.dashboard { max-width: 1100px; margin: 0 auto; }

.hero-section { margin-bottom: 40px; }
.hero-badge {
  display: inline-block;
  padding: 6px 16px;
  border-radius: 20px;
  background: linear-gradient(135deg, rgba($primary, 0.1), rgba($blue, 0.1));
  color: $primary;
  font-size: 12px;
  font-weight: 600;
  font-family: $font-mono;
  letter-spacing: 1px;
  border: 1px solid rgba($primary, 0.15);
}
.hero-title {
  font-family: $font-display;
  font-size: 46px;
  font-weight: 800;
  line-height: 1.15;
  color: $text-primary;
  margin: 18px 0 14px;
  letter-spacing: -1.2px;
}
.hero-desc {
  font-size: 16px;
  color: $text-secondary;
  line-height: 1.6;
  max-width: 520px;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 22px;
  margin-bottom: 42px;
}

.feature-card {
  background: $bg-card;
  border-radius: $radius-2xl;
  padding: 30px;
  cursor: pointer;
  transition: $transition-smooth;
  border: 1px solid $border-default;
  display: flex;
  flex-direction: column;

  &:hover {
    transform: translateY(-6px);
    box-shadow: $shadow-float;
  }
}

.card-icon {
  width: 56px; height: 56px;
  border-radius: 16px;
  @include flex-center;
  margin-bottom: 20px;
}

.card-face .card-icon { background: linear-gradient(135deg, rgba($primary, 0.12), rgba($primary, 0.04)); color: $primary; }
.card-gesture .card-icon { background: linear-gradient(135deg, rgba($accent-amber, 0.12), rgba($accent-amber, 0.04)); color: $accent-amber; }
.card-pose .card-icon { background: linear-gradient(135deg, rgba($accent-green, 0.12), rgba($accent-green, 0.04)); color: $accent-green; }

.feature-card {
  h3 { @include font-heading(20px); margin-bottom: 8px; }
  p { font-size: 14px; color: $text-secondary; line-height: 1.6; flex: 1; }
  .card-action { font-size: 13px; font-weight: 600; color: $primary; margin-top: 18px; display: inline-block; }
}

.info-card-panel {
  background: $bg-card;
  border-radius: $radius-2xl;
  padding: 28px 32px;
  border: 1px solid $border-default;

  h2 { @include font-heading(18px); margin-bottom: 16px; }
}

.tech-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tag {
  padding: 6px 14px;
  border-radius: $radius-sm;
  font-size: 12px;
  font-weight: 600;
  font-family: $font-mono;
  background: #f5f5fa;
  color: #555;
}

@media (max-width: $breakpoint-md) {
  .hero-title { font-size: 32px; }
  .cards-grid { grid-template-columns: 1fr; }
}
</style>
