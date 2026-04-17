<script setup lang="ts">
import { computed } from 'vue'
import { useBraceletStore } from '@/stores/bracelet'
import { categories, beads } from '@/mock/beadData'

const store = useBraceletStore()

const filteredBeads = computed(() => {
  if (store.currentCategory === 'all') return beads
  return beads.filter(b => b.categoryId === store.currentCategory)
})

function addBead(bead: typeof beads[number]) {
  if (!store.isFull) {
    store.addBead(bead)
  }
}
</script>

<template>
  <div class="bead-grid-wrapper">
    <!-- 已满提示 -->
    <Transition name="slide-fade">
      <div v-if="store.isFull" class="full-notice">
        <span class="notice-icon">✨</span>
        <span>已达上限 {{ store.beadCount }}/15 颗</span>
        <span class="notice-hint">点击上方珠子可移除</span>
      </div>
    </Transition>

    <div class="bead-grid">
      <div
        v-for="bead in filteredBeads"
        :key="bead.id"
        class="bead-card"
        :class="{ disabled: store.isFull && !store.selectedBeads.some(b => b.id === bead.id) }"
        @click="addBead(bead)"
        role="button"
        :aria-label="`添加${bead.name}`"
      >
        <div class="bead-preview" :style="{ background: bead.gradient }" />
        <span class="bead-name">{{ bead.name }}</span>

        <!-- 已选标记 -->
        <div v-if="store.selectedBeads.some(b => b.id === bead.id)" class="selected-badge">
          已选
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="filteredBeads.length === 0" class="empty-grid">
      <span class="empty-icon">💎</span>
      <p>该分类暂无珠子</p>
    </div>
  </div>
</template>

<style scoped lang="scss">
.bead-grid-wrapper {
  padding: 4px 16px 28px;
  background: transparent;
  min-height: 200px;

  .full-notice {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    text-align: center;
    font-family: 'Cabin', sans-serif;
    font-size: 12.5px;
    color: #B91C1C;
    padding: 10px 16px;
    margin-bottom: 10px;
    background: linear-gradient(135deg, #fef2f2, #fee2e2);
    border-radius: 14px;
    border: 1px solid #fecaca;

    .notice-icon {
      font-size: 15px;
    }
    .notice-hint {
      color: #9CA3AF;
      font-weight: 400;
    }
  }

  .bead-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;

    .bead-card {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 7px;
      padding: 14px 8px 12px;
      background: #fff;
      border-radius: 16px;
      box-shadow:
        0 1px 3px rgba(124, 45, 18, 0.06),
        0 2px 6px rgba(124, 45, 18, 0.04);
      cursor: pointer;
      transition: all 0.23s cubic-bezier(0.4, 0, 0.2, 1);
      border: 2px solid transparent;
      overflow: hidden;

      &:hover:not(.disabled) {
        transform: translateY(-3px);
        box-shadow:
          0 6px 20px rgba(124, 45, 18, 0.1),
          0 2px 8px rgba(124, 45, 18, 0.05);
        border-color: #FECACA;

        .bead-preview {
          box-shadow:
            inset -3px -3px 8px rgba(0, 0, 0, 0.2),
            inset 2px 2px 6px rgba(255, 255, 255, 0.35),
            0 0 0 2px rgba(161, 98, 7, 0.2);
        }
      }

      &:active:not(.disabled) {
        transform: scale(0.96) translateY(-1px);
        transition-duration: 0.08s;
      }

      &.disabled {
        opacity: 0.42;
        cursor: not-allowed;
        filter: saturate(0.5);
      }

      .bead-preview {
        width: 52px;
        height: 52px;
        border-radius: 50%;
        box-shadow:
          inset -2px -2px 7px rgba(0, 0, 0, 0.2),
          inset 2px 2px 5px rgba(255, 255, 255, 0.35);
        transition: all 0.23s ease;
      }

      .bead-name {
        font-family: 'Cabin', sans-serif;
        font-size: 11.5px;
        color: #450A0A;
        text-align: center;
        line-height: 1.3;
        font-weight: 600;
        letter-spacing: 0.2px;
      }

      .selected-badge {
        position: absolute;
        top: 6px;
        right: 6px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: linear-gradient(135deg, #7C2D12, #A16207);
        color: #fff;
        font-size: 9px;
        font-family: 'Cabin', sans-serif;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 1;
        box-shadow: 0 2px 6px rgba(124, 45, 18, 0.3);
      }
    }
  }

  .empty-grid {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 48px 0;
    color: #D1D5DB;
    gap: 8px;

    .empty-icon {
      font-size: 32px;
      opacity: 0.6;
    }

    p {
      font-family: 'Cabin', sans-serif;
      font-size: 14px;
      margin: 0;
      color: #9CA3AF;
    }
  }
}

/* ---- 过渡动画 ---- */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.25s ease;
}
.slide-fade-enter-from {
  opacity: 0;
  transform: translateY(-8px);
}
.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
