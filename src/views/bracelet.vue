<script setup lang="ts">
import BraceletCanvas from '@/components/bracelet/BraceletCanvas.vue'
import CategoryTabs from '@/components/bracelet/CategoryTabs.vue'
import BeadGrid from '@/components/bracelet/BeadGrid.vue'
</script>

<template>
  <div class="bracelet-page">
    <!-- 顶部标题区 -->
    <header class="page-header">
      <div class="header-bg-pattern" />
      <h1 class="page-title">手串定制</h1>
      <p class="page-subtitle">挑选珠子，打造你的专属手串</p>
      <div class="title-deco" />
    </header>

    <!-- 圆环展示区 -->
    <section class="preview-section">
      <BraceletCanvas />
    </section>

    <!-- 分割线 -->
    <div class="divider-wrapper">
      <div class="divider-line" />
      <span class="divider-text">选择珠子</span>
      <div class="divider-line" />
    </div>

    <!-- 选择区 -->
    <section class="select-section">
      <CategoryTabs />
      <BeadGrid />
    </section>
  </div>
</template>

<style scoped lang="scss">
/* ===== Google Fonts 导入 ===== */
@import url('https://fonts.googleapis.com/css2?family=Amatic+SC:wght@400;700&family=Cabin:wght@400;500;600;700&display=swap');

.bracelet-page {
  min-height: 100vh;
  min-height: 100dvh;
  background: #FEF2F2;
  display: flex;
  flex-direction: column;

  .page-header {
    position: relative;
    text-align: center;
    padding: 28px 20px 16px;
    background: linear-gradient(165deg, #fef2f2 0%, #fde8e8 40%, #f5d0c5 100%);
    overflow: hidden;

    // 背景纹理装饰
    .header-bg-pattern {
      position: absolute;
      inset: 0;
      opacity: 0.06;
      background-image: radial-gradient(circle at 30% 40%, #7C2D12 1.5px, transparent 1.6px),
                        radial-gradient(circle at 70% 60%, #A16207 1px, transparent 1.1px);
      background-size: 36px 36px, 28px 28px;
    }

    .page-title {
      position: relative;
      font-family: 'Amatic SC', cursive;
      font-size: 42px;
      font-weight: 700;
      color: #450A0A;
      margin: 0 0 2px;
      letter-spacing: 3px;
      line-height: 1.1;
    }

    .page-subtitle {
      position: relative;
      font-family: 'Cabin', sans-serif;
      font-size: 14px;
      color: #7C2D12;
      margin: 0;
      font-weight: 500;
      letter-spacing: 1px;
      opacity: 0.75;
    }

    .title-deco {
      width: 48px;
      height: 3px;
      margin: 10px auto 0;
      border-radius: 2px;
      background: linear-gradient(90deg, transparent, #A16207, transparent);
    }
  }

  .preview-section {
    position: relative;
    background: linear-gradient(180deg, #fde8e8 0%, #FEF2F2 60%, #fff 100%);
    border-bottom-left-radius: 32px;
    border-bottom-right-radius: 32px;
    padding-bottom: 4px;
    box-shadow: 0 -4px 24px rgba(124, 45, 18, 0.06);

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 56px;
      height: 4px;
      border-radius: 0 0 4px 4px;
      background: #B91C1C;
      opacity: 0.25;
    }
  }

  .divider-wrapper {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px 24px 10px;

    .divider-line {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, transparent, #FECACA, transparent);
    }

    .divider-text {
      font-family: 'Amatic SC', cursive;
      font-size: 22px;
      font-weight: 700;
      color: #9CA3AF;
      white-space: nowrap;
      letter-spacing: 2px;
    }
  }

  .select-section {
    flex: 1;
    background: #fff;
    border-top-left-radius: 24px;
    border-top-right-radius: 24px;
    margin: 0 8px;
    box-shadow: 0 -2px 16px rgba(124, 45, 18, 0.04);
  }
}
</style>
