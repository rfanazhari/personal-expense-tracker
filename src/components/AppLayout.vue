<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: '🏠' },
  { name: 'Pengeluaran', path: '/expenses', icon: '💸' },
  { name: 'Recurring', path: '/recurring', icon: '🔁' },
  { name: 'Laporan', path: '/report', icon: '📊' }
]

const isActive = (path) => {
  return route.path.startsWith(path)
}
</script>

<template>
  <div class="h-full min-h-screen relative">
    <!-- Main Content -->
    <main class="w-full">
      <slot />
    </main>

    <!-- Bottom Navigation -->
    <nav class="fixed bottom-0 left-0 right-0 h-[64px] bg-app-bg/95 backdrop-blur border-t border-app-border z-50 pb-safe box-content">
      <div class="max-w-md mx-auto h-full flex justify-around items-center px-2">
        <router-link
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="flex flex-col items-center justify-center w-full h-full gap-1 transition-all"
          :class="isActive(item.path) ? 'text-app-primary scale-105' : 'text-app-muted hover:text-app-text'"
        >
          <span class="text-xl" :class="{ 'grayscale opacity-50': !isActive(item.path) }">{{ item.icon }}</span>
          <span class="text-[10px] font-medium tracking-wide">{{ item.name }}</span>
        </router-link>
      </div>
    </nav>
  </div>
</template>
