<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useDashboardStore } from '@/stores/dashboard'
import { useExpensesStore } from '@/stores/expenses'
import { useToast } from 'vue-toastification'
import { useFormatting } from '@/composables/useFormatting'

const authStore = useAuthStore()
const dashboardStore = useDashboardStore()
const expensesStore = useExpensesStore()
const router = useRouter()
const toast = useToast()
const { formatRupiah, getMonthName } = useFormatting()

const formatShortDate = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short'
  }).format(date)
}

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}

onMounted(() => {
  dashboardStore.fetchDashboardData()
})

const getCategoryClass = (category) => {
  switch(category) {
    case 'Gaji': return 'bg-app-success/20 text-app-success'
    case 'Tunjangan': return 'bg-app-primary/20 text-app-primary'
    case 'BPJS': return 'bg-[#F59E0B]/20 text-[#F59E0B]'
    case 'Operasional': return 'bg-app-secondary/20 text-app-secondary'
    default: return 'bg-app-muted/20 text-app-muted'
  }
}

const generateRecurring = async () => {
  try {
    const month = dashboardStore.selectedMonth
    const year = dashboardStore.selectedYear
    const result = await expensesStore.generateFromRecurring(month, year)
    
    if (result.inserted > 0) {
      toast.success(`${result.inserted} item berhasil di-generate`)
      dashboardStore.fetchDashboardData()
    } else {
      toast.info('Semua recurring sudah di-generate bulan ini')
    }
  } catch (error) {
    toast.error(error.message || 'Terjadi kesalahan saat generate recurring')
  }
}

const handleMonthChange = (e) => {
  dashboardStore.setMonth(Number(e.target.value), dashboardStore.selectedYear)
}

const handleYearChange = (e) => {
  dashboardStore.setMonth(dashboardStore.selectedMonth, Number(e.target.value))
}

const availableYears = computed(() => {
  const currentYear = new Date().getFullYear()
  return [currentYear - 2, currentYear - 1, currentYear, currentYear + 1, currentYear + 2]
})
</script>

<template>
  <div class="p-4 space-y-6 pb-32 relative min-h-screen">
    <!-- Header App Bar -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-xl font-bold text-app-text">Dashboard</h1>
        <p class="text-xs text-app-muted">{{ authStore.user?.email }}</p>
      </div>
      <button 
        @click="handleLogout"
        class="w-10 h-10 flex items-center justify-center rounded-xl bg-app-card border border-app-border text-app-danger active:scale-95 transition-transform shadow-[0_0_16px_rgba(99,102,241,0.05)]"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
      </button>
    </div>

    <!-- SECTION 1: BALANCE CARD -->
    <div class="w-full bg-gradient-to-br from-[#6366F1] to-[#22D3EE] rounded-3xl py-8 px-6 text-center shadow-[0_8px_32px_rgba(99,102,241,0.25)] relative overflow-hidden">
      <!-- Glow effect inside card -->
      <div class="absolute -top-24 -right-24 w-48 h-48 bg-white/20 rounded-full blur-3xl"></div>
      <div class="absolute -bottom-24 -left-24 w-48 h-48 bg-black/20 rounded-full blur-3xl"></div>
      
      <div v-if="dashboardStore.loading" class="animate-pulse rounded-3xl h-40 bg-white/10 relative z-10 flex items-center justify-center">
      </div>
      <div v-else class="relative z-10 flex flex-col items-center">
        <p class="text-[13px] opacity-85 font-medium mb-2 text-white">Saldo Bulan Ini</p>
        <h2 class="text-[32px] font-mono font-bold tracking-tight mb-4"
            :class="dashboardStore.saldo < 0 ? 'text-[#FCA5A5]' : 'text-white'">
          {{ formatRupiah(dashboardStore.saldo) }}
        </h2>
        
        <div class="flex items-center justify-center gap-2 mb-6">
          <select 
            :value="dashboardStore.selectedMonth" 
            @change="handleMonthChange"
            class="bg-[#0A0E1A]/30 border border-white/20 text-white text-xs font-medium px-3 py-1.5 rounded-full outline-none appearance-none pr-8 relative cursor-pointer"
            style="background-image: url('data:image/svg+xml;utf8,<svg fill=%22white%22 height=%2224%22 viewBox=%220 0 24 24%22 width=%2224%22 xmlns=%22http://www.w3.org/2000/svg%22><path d=%22M7 10l5 5 5-5z%22/><path d=%22M0 0h24v24H0z%22 fill=%22none%22/></svg>'); background-repeat: no-repeat; background-position-x: 100%; background-position-y: 50%;"
          >
            <option v-for="m in 12" :key="m" :value="m" class="text-app-text bg-app-card">{{ getMonthName(m) }}</option>
          </select>
          
          <select 
            :value="dashboardStore.selectedYear" 
            @change="handleYearChange"
            class="bg-[#0A0E1A]/30 border border-white/20 text-white text-xs font-medium px-3 py-1.5 rounded-full outline-none appearance-none pr-8 relative cursor-pointer"
            style="background-image: url('data:image/svg+xml;utf8,<svg fill=%22white%22 height=%2224%22 viewBox=%220 0 24 24%22 width=%2224%22 xmlns=%22http://www.w3.org/2000/svg%22><path d=%22M7 10l5 5 5-5z%22/><path d=%22M0 0h24v24H0z%22 fill=%22none%22/></svg>'); background-repeat: no-repeat; background-position-x: 100%; background-position-y: 50%;"
          >
            <option v-for="y in availableYears" :key="y" :value="y" class="text-app-text bg-app-card">{{ y }}</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-8 w-full border-t border-white/20 pt-4">
          <div class="text-center">
            <p class="text-[12px] opacity-80 text-white mb-1">Debit</p>
            <p class="font-mono text-[14px] font-bold text-white">{{ formatRupiah(dashboardStore.totalDebit) }}</p>
          </div>
          <div class="text-center">
            <p class="text-[12px] opacity-80 text-white mb-1">Kredit</p>
            <p class="font-mono text-[14px] font-bold text-white">{{ formatRupiah(dashboardStore.totalKredit) }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- SECTION 2: MINI CARDS (grid 2 kolom) -->
    <div class="grid grid-cols-2 gap-4">
      <div class="bg-[#111827] border border-[#1E293B] rounded-2xl p-4 flex flex-col items-center justify-center gap-3">
        <div class="text-2xl">📋</div>
        <span class="text-2xl font-bold text-white">{{ dashboardStore.totalItemsThisMonth }}</span>
        <span class="text-xs font-medium text-app-muted text-center">Transaksi Bulan Ini</span>
      </div>
      <div class="bg-[#111827] border border-[#1E293B] rounded-2xl p-4 flex flex-col items-center justify-center gap-3">
        <div class="text-2xl">🔁</div>
        <span class="text-2xl font-bold text-white">{{ dashboardStore.totalActiveRecurring }}</span>
        <span class="text-xs font-medium text-app-muted text-center">Template Recurring</span>
      </div>
    </div>

    <!-- SECTION 3: QUICK ACTION -->
    <div class="grid grid-cols-2 gap-4">
      <button 
        @click="router.push('/expenses')"
        class="w-full bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white rounded-xl py-3 px-2 text-sm font-bold shadow-lg shadow-indigo-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
      >
        <span>➕</span> Tambah Pengeluaran
      </button>
      
      <button 
        @click="generateRecurring"
        :disabled="expensesStore.loading"
        class="w-full bg-gradient-to-r from-[#0EA5E9] to-[#22D3EE] text-[#0A0E1A] rounded-xl py-3 px-2 text-sm font-bold shadow-lg shadow-cyan-500/20 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
      >
        <svg v-if="expensesStore.loading" class="animate-spin -ml-1 mr-1 h-4 w-4 text-[#0A0E1A]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
        <span v-else>🔁</span>
        <span>Generate Recurring</span>
      </button>
    </div>

    <!-- SECTION 4: TRANSAKSI TERAKHIR -->
    <div>
      <div class="flex justify-between items-end mb-4">
        <h2 class="text-lg font-bold text-app-text">Transaksi Terakhir</h2>
        <button @click="router.push('/expenses')" class="text-xs text-app-primary hover:text-app-primaryHover transition-colors font-medium">Lihat Semua</button>
      </div>
      
      <div v-if="dashboardStore.loading" class="space-y-3">
        <div v-for="i in 5" :key="i" class="animate-pulse bg-[#1E293B] rounded-xl h-16 w-full"></div>
      </div>
      
      <div v-else-if="dashboardStore.recentTransactions.length === 0" class="flex flex-col items-center justify-center py-8 px-4 bg-app-card border border-app-border rounded-2xl">
        <div class="text-4xl mb-3">📭</div>
        <p class="text-sm text-app-muted mb-4 text-center">Belum ada transaksi bulan ini</p>
        <button 
          @click="router.push('/expenses')"
          class="bg-[#1E293B]/50 border border-app-border text-white rounded-xl px-4 py-2 text-xs font-bold active:scale-95 transition-all"
        >
          ➕ Tambah Sekarang
        </button>
      </div>

      <div v-else class="bg-app-card border border-app-border rounded-2xl overflow-hidden shadow-[0_0_16px_rgba(99,102,241,0.03)]">
        <div v-for="trx in dashboardStore.recentTransactions" :key="trx.id" class="p-4 flex justify-between items-center border-b border-[#1E293B] last:border-b-0 relative overflow-hidden active:scale-[0.99] transition-transform">
          <div class="flex flex-col gap-1.5 relative z-10 w-full">
            <p class="font-semibold text-[#F1F5F9] text-sm">{{ trx.name }}</p>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-full text-[12px] font-medium" :class="getCategoryClass(trx.category)">
                {{ trx.category }}
              </span>
              <span class="text-[12px] text-[#94A3B8]">{{ formatShortDate(trx.date) }}</span>
            </div>
          </div>
          <div class="text-right whitespace-nowrap relative z-10 pl-2 flex flex-col items-end gap-1">
            <p class="font-mono font-bold text-[14px]"
               :class="trx.type === 'debit' ? 'text-[#EF4444]' : 'text-[#10B981]'">
              {{ trx.type === 'debit' ? '-' : '+' }}{{ formatRupiah(trx.amount) }}
            </p>
            <span class="text-[11px] font-medium"
                  :class="trx.status?.toLowerCase() === 'paid' ? 'text-[#059669]' : 'text-[#D97706]'">
              {{ trx.status }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
