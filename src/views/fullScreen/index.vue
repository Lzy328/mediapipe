<script setup lang="ts">
import FullScreen from './components/FullScreen.vue'
</script>

<template>
  <full-screen class="screen" :width="1920" :height="1080">
    <div style="color: red; font-size: 100px">111</div>
  </full-screen>

</template>

<style scoped lang="scss">
.screen {
  background: #00D4FF;
}
</style>