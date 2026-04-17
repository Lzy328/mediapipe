import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Bead } from '@/mock/beadData'

const MAX_BEADS = 15

export const useBraceletStore = defineStore('bracelet', () => {
  const selectedBeads = ref<Bead[]>([])
  const currentCategory = ref<string>('all')

  const beadCount = computed(() => selectedBeads.value.length)
  const isFull = computed(() => selectedBeads.value.length >= MAX_BEADS)

  function addBead(bead: Bead): boolean {
    if (isFull.value) return false
    selectedBeads.value.push(bead)
    return true
  }

  function removeBead(index: number) {
    if (index >= 0 && index < selectedBeads.value.length) {
      selectedBeads.value.splice(index, 1)
    }
  }

  function clearBeads() {
    selectedBeads.value = []
  }

  function setCategory(categoryId: string) {
    currentCategory.value = categoryId
  }

  function moveBead(fromIndex: number, toIndex: number) {
    if (fromIndex < 0 || fromIndex >= selectedBeads.value.length) return
    if (toIndex < 0 || toIndex > selectedBeads.value.length) return
    if (fromIndex === toIndex) return
    const [bead] = selectedBeads.value.splice(fromIndex, 1)
    selectedBeads.value.splice(toIndex, 0, bead)
  }

  /** 按新顺序替换整个珠子数组（拖拽排序后调用，避免多次触发 watcher） */
  function reorderBeads(newOrder: Bead[]) {
    selectedBeads.value = newOrder
  }

  return {
    selectedBeads,
    currentCategory,
    beadCount,
    isFull,
    addBead,
    removeBead,
    clearBeads,
    setCategory,
    moveBead,
    reorderBeads,
  }
})
