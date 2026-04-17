<script setup lang="ts">
import { useBraceletStore } from '@/stores/bracelet'
import { categories } from '@/mock/beadData'

const store = useBraceletStore()

function selectCategory(id: string) {
  store.setCategory(id)
}
</script>

<template>
  <div class="category-tabs">
    <div class="tabs-scroll">
      <button
        v-for="cat in categories"
        :key="cat.id"
        class="tab-item"
        :class="{ active: store.currentCategory === cat.id }"
        @click="selectCategory(cat.id)"
      >
        <span class="tab-icon">{{ cat.icon }}</span>
        <span class="tab-name">{{ cat.name }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.category-tabs {
  padding: 16px 16px 8px;
  background: transparent;

  .tabs-scroll {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    scrollbar-width: none;
    &::-webkit-scrollbar {
      display: none;
    }

    .tab-item {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 7px 18px;
      border-radius: 22px;
      border: 1.5px solid #FECACA;
      background: rgba(254,242,242,0.6);
      color: #7C2D12;
      font-family: 'Cabin', sans-serif;
      font-size: 13px;
      font-weight: 500;
      white-space: nowrap;
      cursor: pointer;
      flex-shrink: 0;
      transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);

      &:hover:not(.active) {
        border-color: #F5B5B5;
        background: rgba(254,242,242,0.9);
        transform: translateY(-1px);
        box-shadow: 0 2px 8px rgba(124, 45, 18, 0.08);
      }

      &:active:not(.active) {
        transform: scale(0.97);
      }

      &.active {
        background: linear-gradient(135deg, #7C2D12 0%, #9A3412 100%);
        color: #fff;
        border-color: transparent;
        box-shadow: 0 3px 12px rgba(124, 45, 18, 0.3);

        .tab-icon {
          filter: brightness(1.1);
        }
      }

      .tab-icon {
        font-size: 15px;
        line-height: 1;
      }

      .tab-name {
        line-height: 1;
        letter-spacing: 0.3px;
      }
    }
  }
}
</style>
