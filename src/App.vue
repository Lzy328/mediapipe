<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <RouterView />
</template>

<style lang="scss">
@use './styles/variables' as *;

// Global reset & base
*,
*::before,
*::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  font-size: 16px;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

body {
  font-family: $font-display;
  color: $text-primary;
  background: $bg-body;
  //line-height: 1.6;
  overflow-x: hidden;
}

// Custom scrollbar
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: transparent; }
//::-webkit-scrollbar-thumb { background: rgba($primary, 0.25); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: rgba($primary, 0.4); }

// Selection
::selection { background: rgba($primary, 0.2); color: inherit; }
</style>