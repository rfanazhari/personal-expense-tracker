<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import AppLayout from '@/components/AppLayout.vue'

const authStore = useAuthStore()

onMounted(async () => {
  await authStore.initAuth()
})
</script>

<template>
  <div v-if="authStore.loading" class="min-h-screen flex items-center justify-center bg-app-bg">
    <div class="animate-pulse flex flex-col items-center">
      <div class="h-12 w-12 rounded-full border-t-2 border-r-2 border-app-primary animate-spin mb-4"></div>
      <p class="text-app-muted text-sm font-medium">Loading...</p>
    </div>
  </div>
  <div v-else class="bg-app-bg min-h-screen text-app-text font-sans selection:bg-app-primary/30">
    <router-view v-slot="{ Component, route }">
      <AppLayout v-if="route.meta.requiresAuth">
        <transition name="fade" mode="out-in">
          <component :is="Component" :key="route.fullPath" />
        </transition>
      </AppLayout>
      <transition v-else name="fade" mode="out-in">
        <component :is="Component" :key="route.fullPath" />
      </transition>
    </router-view>
  </div>
</template>

<style>
/* Global styles moved to style.css */
</style>
