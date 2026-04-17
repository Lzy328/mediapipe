<template>
  <div class="ScreenAdapter" :style="style">
    <slot />
  </div>
</template>

<script setup>
import { toRefs, onMounted, onBeforeUnmount, computed } from "vue";
const props = defineProps({
  width: {
    type: Number,
    default: () => 2560,
  },
  height: {
    type: Number,
    default: () => 960,
  },
});

const { width, height } = toRefs(props)

const style = computed(() => {
  return {
    width: width.value + 'px',
    height: height.value + 'px',
    transform: 'scale(1) translate(-50%, -50%)'
  }
})

onMounted(() => {
  style.value.width = width.value + 'px'
  style.value.height = height.value + 'px'

  setScale();
  window.addEventListener('resize',Debounce(setScale, 1000))
})

const Debounce = (fn, t) => {
  const delay = t || 500
  let timer = null
  return function() {
    const args = arguments
    if (timer) {
      clearTimeout(timer)
    }
    const context = this
    timer = setTimeout(() => {
      timer = null
      fn.apply(context, args)
    }, delay)
  }
}
// 获取放大缩小比例
const getScale = () => {
  const w = window.innerWidth / width.value;
  const h = window.innerHeight / height.value;
  if(w<h){
    //已高度缩放
    return [w,w]
  }
  if(w>h){
    //已高度缩放
    return [h,h]
  }
  return [w,h]
}

// 设置比例
const setScale = () => {
  style.value.transform = 'scale(' + getScale()[0] + ','+ getScale()[1]+') translate(-50%, -50%)'
}

onBeforeUnmount(() => {
  window.removeEventListener('resize',this.Debounce(this.setScale, 1000))
});
</script>
<style scoped>
.ScreenAdapter {
  transform-origin: 0 0;
  position: absolute;
  left: 50%;
  top: 50%;
  overflow: hidden;
  transition: 0.3s;
  overflow-x: hidden;
}
</style>
