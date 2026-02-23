<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMsg = ref('')

const handleLogin = async () => {
  if (!email.value || !password.value) {
    errorMsg.value = 'Please enter both email and password'
    return
  }
  
  loading.value = true
  errorMsg.value = ''
  
  const { error } = await authStore.login(email.value, password.value)
  
  loading.value = false
  
  if (error) {
    errorMsg.value = error.message
  } else {
    router.push('/dashboard')
  }
}
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center p-4">
    <!-- Header Outside Card -->
    <div class="text-center mb-8">
      <h1 class="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-app-primary to-app-secondary">
        Expense Tracker
      </h1>
      <p class="text-app-muted text-sm mt-2">Welcome back! Please login to your account.</p>
    </div>

    <!-- Card Form -->
    <div class="max-w-md w-full bg-app-card rounded-2xl border border-app-border p-6 md:p-8 shadow-[0_0_16px_rgba(99,102,241,0.08)]">
      <form @submit.prevent="handleLogin" class="space-y-5">
        <!-- Error Message -->
        <div v-if="errorMsg" class="bg-app-danger/20 text-app-danger text-sm p-3 rounded-xl border border-app-danger/50 flex items-center gap-2">
          <span>⚠️</span> {{ errorMsg }}
        </div>
        
        <div class="space-y-1">
          <label for="email" class="block text-sm text-app-muted">Email</label>
          <input 
            id="email" 
            type="email" 
            v-model="email" 
            required
            class="w-full h-12 px-4 bg-[#1E293B] border border-[#334155] rounded-xl focus:border-app-primary focus:shadow-[0_0_12px_rgba(99,102,241,0.3)] outline-none text-app-text transition-all placeholder-slate-500"
            placeholder="you@example.com"
          />
        </div>
        
        <div class="space-y-1">
          <label for="password" class="block text-sm text-app-muted">Password</label>
          <input 
            id="password" 
            type="password" 
            v-model="password" 
            required
            class="w-full h-12 px-4 bg-[#1E293B] border border-[#334155] rounded-xl focus:border-app-primary focus:shadow-[0_0_12px_rgba(99,102,241,0.3)] outline-none text-app-text transition-all placeholder-slate-500"
            placeholder="••••••••"
          />
        </div>
        
        <button 
          type="submit" 
          :disabled="loading"
          class="w-full h-12 bg-gradient-to-r from-app-primary to-app-primaryHover text-white font-medium rounded-xl active:scale-95 transition-all duration-150 flex items-center justify-center disabled:opacity-70 disabled:active:scale-100 mt-2"
        >
          <svg v-if="loading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {{ loading ? 'Logging in...' : 'Login' }}
        </button>
      </form>
      
      <!-- Footer -->
      <div class="mt-8 text-center text-sm text-app-muted">
        Don't have an account? 
        <router-link to="/register" class="text-app-primary hover:text-app-primaryHover font-medium ml-1 transition-colors">Register here</router-link>
      </div>
    </div>
  </div>
</template>
