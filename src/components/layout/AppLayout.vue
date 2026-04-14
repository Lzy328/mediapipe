<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const collapsed = ref(false)
const mobileOpen = ref(false)

const navItems = computed(() =>
  router
    .getRoutes()
    .find((r) => r.path === '/')?.children
    .map((child) => ({
      path: child.path,
      name: child.name as string,
      meta: child.meta,
      fullPath: '/' + child.path,
    })) || []
)

const currentPath = computed(() => route.path)

function navigateTo(path: string) {
  router.push(path)
  mobileOpen.value = false
}

async function handleLogout() {
  userStore.logout()
  router.push('/login')
}
</script>

<template>
  <div class="layout-container">
    <!-- Mobile Overlay -->
    <Transition name="fade">
      <div v-if="mobileOpen" class="mobile-overlay" @click="mobileOpen = false" />
    </Transition>

    <!-- Sidebar -->
    <aside :class="['sidebar', { 'sidebar--collapsed': collapsed, 'sidebar--open': mobileOpen }]">
      <div class="sidebar-inner">
        <div class="sidebar-header">
          <div class="logo">
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="36" height="36" rx="10" fill="url(#logo-grad)" />
              <path d="M9 18L15 24L27 12" stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
              <defs><linearGradient id="logo-grad" x1="0" y1="0" x2="36" y2="36"><stop stop-color="#6C63FF"/><stop offset="1" stop-color="#3B82F6"/></linearGradient></defs>
            </svg>
            <span v-show="!collapsed" class="logo-text">Vision<span class="logo-accent">Lab</span></span>
          </div>
        </div>

        <nav class="nav-list">
          <button
            v-for="item in navItems"
            :key="item.fullPath"
            :class="['nav-item', { 'nav-item--active': item.fullPath === currentPath }]"
            @click="navigateTo(item.fullPath)"
          >
            <svg class="nav-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <template v-if="item.meta.icon === 'Monitor'"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></template>
              <template v-else-if="item.meta.icon === 'ScanFace'"><circle cx="12" cy="8" r="5"/><line x1="3" y1="4" x2="4" y2="4"/><line x1="20" y1="4" x2="21" y2="4"/><line x1="3" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="21" y2="12"/><path d="M7 21s2-3 5-3 5 3 5 3"/></template>
              <template v-else-if="item.meta.icon === 'Hand'"><path d="M18 11V6a2 2 0 00-2-2 2 2 0 00-2 2v1M14 10V4a2 2 0 00-2-2 2 2 0 00-2 2v2M10 10V6a2 2 0 00-2-2 2 2 0 00-2 2v8a8 8 0 0016 0v-3M8 13a2 2 0 01-2-2"/></template>
              <template v-else-if="item.meta.icon === 'User'"><circle cx="12" cy="5" r="3"/><line x1="12" y1="22" x2="12" y2="8"/><path d="M5 12H2a10 10 0 0020 0h-3"/></template>
              <template v-else><circle cx="12" cy="7" r="4"/><path d="M5.5 21a8.38 8.38 0 0113 0"/></template>
            </svg>
            <span v-show="!collapsed" class="nav-label">{{ item.meta.title }}</span>
          </button>
        </nav>

        <div v-show="!collapsed" class="sidebar-footer">
          <div class="user-card">
            <div class="user-avatar">{{ (userStore.userInfo?.username || 'U')[0].toUpperCase() }}</div>
            <div class="user-info">
              <span class="user-name">{{ userStore.userInfo?.username || '用户' }}</span>
              <span class="user-role">开发者</span>
            </div>
            <button class="logout-btn" title="退出登录" @click="handleLogout">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </button>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main Area -->
    <div :class="['main-wrapper', { 'main-wrapper--collapsed': collapsed }]">
      <header class="topbar">
        <button class="menu-toggle" @click="mobileOpen = !mobileOpen">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
        <button class="collapse-toggle desktop-only" @click="collapsed = !collapsed">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline :points="collapsed ? '15 18 9 12 15 6' : '9 18 15 12 9 6'" /></svg>
        </button>
        <h1 class="page-title">{{ route.meta.title || 'Vision Lab' }}</h1>
        <div class="topbar-spacer"></div>
      </header>

      <main class="content-area">
        <router-view v-slot="{ Component }">
          <transition name="page-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>

      <footer class="app-footer">
        <p>MediaPipe Vision Studio &copy; {{ new Date().getFullYear() }} &mdash; Powered by Google MediaPipe</p>
      </footer>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.layout-container {
  display: flex;
  min-height: 100vh;
  background: $bg-body;
}

// ===== Sidebar =====
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 100;
  width: $sidebar-width;
  height: 100vh;
  background: $sidebar-bg;
  transition: width 0.3s $ease-out;
  display: flex;
  flex-direction: column;

  &--collapsed { width: $sidebar-collapsed-width; }
}

.sidebar-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.sidebar-header {
  padding: 24px 20px 20px;
  flex-shrink: 0;
}

.logo { display: flex; align-items: center; gap: 12px; }
.logo-text {
  font-family: $font-display;
  font-size: 22px;
  font-weight: 700;
  color: $sidebar-text;
  letter-spacing: -0.5px;
}
.logo-accent {
  background: linear-gradient(135deg, $primary, $cyan);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

// Navigation
.nav-list {
  flex: 1;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-y: auto;
}

.nav-item {
  @include flex-center;
  justify-content: flex-start;
  gap: 14px;
  padding: 12px 16px;
  border-radius: $radius-md;
  color: $sidebar-muted;
  font-family: $font-display;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: $transition-base;
  border: none;
  background: transparent;
  text-align: left;
  width: 100%;

  &:hover {
    background: $sidebar-hover-bg;
    color: #c8cbe0;
  }

  &--active {
    background: $sidebar-active-bg;
    color: #fff;
    box-shadow: 0 0 20px rgba($primary, 0.15);

    .nav-icon { color: $primary; }
  }

  &:hover .nav-icon { transform: scale(1.1); }
}

.nav-icon {
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.nav-label { white-space: nowrap; overflow: hidden; }

// Sidebar Footer
.sidebar-footer {
  padding: 16px 14px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
}

.user-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: $radius-md;
  background: rgba(255, 255, 255, 0.04);
}

.user-avatar {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: linear-gradient(135deg, $primary, $blue);
  @include flex-center;
  color: white;
  font-weight: 700;
  font-size: 15px;
  font-family: $font-display;
  flex-shrink: 0;
}

.user-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.user-name {
  font-size: 13px;
  font-weight: 600;
  color: $sidebar-text;
  font-family: $font-display;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.user-role { font-size: 11px; color: #6b7084; }

.logout-btn {
  margin-left: auto;
  background: none;
  border: none;
  color: #6b7084;
  cursor: pointer;
  padding: 6px;
  border-radius: $radius-sm;
  @include flex-center;
  transition: $transition-base;
  flex-shrink: 0;

  &:hover {
    color: #ff6b6b;
    background: rgba(255, 107, 107, 0.1);
  }
}

// ===== Main Wrapper =====
.main-wrapper {
  flex: 1;
  margin-left: $sidebar-width;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  transition: margin-left 0.3s $ease-out;

  &--collapsed { margin-left: $sidebar-collapsed-width; }
}

// Top Bar
.topbar {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 32px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(20px) saturate(180%);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.menu-toggle {
  display: none;
  background: none;
  border: none;
  color: #333;
  cursor: pointer;
  padding: 6px;
  border-radius: $radius-sm;
  transition: background 0.2s;
  @include flex-center;

  &:hover { background: rgba(0, 0, 0, 0.06); }
}

.collapse-toggle {
  background: none;
  border: 1px solid rgba(0, 0, 0, 0.08);
  cursor: pointer;
  padding: 6px;
  border-radius: $radius-sm;
  color: #555;
  transition: $transition-base;
  @include flex-center;

  &:hover { background: rgba($primary, 0.06); color: $primary; }
}

.page-title {
  font-family: $font-display;
  font-size: 20px;
  font-weight: 700;
  color: $text-primary;
  letter-spacing: -0.3px;
}

.topbar-spacer { flex: 1; }

.content-area { flex: 1; padding: 28px 32px; }

.app-footer {
  text-align: center;
  padding: 20px;
  color: $text-muted;
  font-size: 12px;
  font-family: $font-display;
  border-top: 1px solid rgba(0, 0, 0, 0.04);
}

.mobile-overlay {
  display: none;
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(4px);
}

.desktop-only { display: flex; }

// Transitions
.page-fade-enter-active { animation: pageIn 0.35s ease; }
.page-fade-leave-active { animation: pageOut 0.2s ease; }
@keyframes pageIn {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes pageOut {
  from { opacity: 1; transform: translateY(0); }
  to   { opacity: 0; transform: translateY(-8px); }
}

.fade-enter-active { transition: opacity 0.3s ease; }
.fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

// ===== Responsive =====
@media (max-width: $breakpoint-lg) {
  .desktop-none-lg { display: none; }
  .desktop-only { display: none !important; }
  .sidebar { transform: translateX(-100%); width: $sidebar-width; }
  .sidebar--collapsed { width: $sidebar-width; }
  .sidebar--open { transform: translateX(0); }
  .main-wrapper, .main-wrapper--collapsed { margin-left: 0; }
  .menu-toggle { display: flex; align-items: center; justify-content: center; }
  .mobile-overlay { display: block; }
  .content-area { padding: 20px 18px; }
  .topbar { padding: 14px 18px; }
}

@media (max-width: $breakpoint-md) {
  .content-area { padding: 16px 14px; }
  .topbar { padding: 12px 14px; }
  .page-title { font-size: 17px; }
}
</style>