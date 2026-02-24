<template>
  <div class="p-4 space-y-6 pb-24 relative min-h-screen">
    <!-- Header & Filter -->
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold text-app-text">Pengeluaran</h1>
      </div>
      
      <div class="flex gap-3">
        <!-- Month Filter -->
        <select 
          v-model="selectedMonth" 
          @change="fetchData"
          class="flex-1 h-12 px-4 bg-[#1E293B] border border-[#334155] rounded-xl focus:border-app-primary focus:shadow-[0_0_12px_rgba(99,102,241,0.3)] outline-none text-app-text appearance-none"
        >
          <option v-for="(m, i) in months" :key="i" :value="i + 1">{{ m }}</option>
        </select>
        
        <!-- Year Filter -->
        <select 
          v-model="selectedYear" 
          @change="fetchData"
          class="w-28 h-12 px-4 bg-[#1E293B] border border-[#334155] rounded-xl focus:border-app-primary focus:shadow-[0_0_12px_rgba(99,102,241,0.3)] outline-none text-app-text appearance-none text-center"
        >
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>

      <!-- Actions -->
      <div class="flex gap-3">
        <button 
          @click="generateFromRecurring"
          :disabled="store.loading"
          class="flex-1 h-12 flex items-center justify-center bg-transparent border border-app-primary text-app-primary rounded-xl font-medium active:scale-95 transition-transform disabled:opacity-50"
        >
          Generate Recurring
        </button>
        <button 
          @click="openAddForm"
          class="flex-1 h-12 flex items-center justify-center bg-gradient-to-r from-app-primary to-app-primaryHover text-white rounded-xl font-medium active:scale-95 transition-transform"
        >
          + Tambah
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="store.loading && store.items.length === 0" class="flex flex-col space-y-3">
      <div v-for="i in 3" :key="i" class="h-20 bg-app-border animate-pulse rounded-2xl"></div>
    </div>

    <!-- Empty State -->
    <div v-else-if="store.items.length === 0" class="flex flex-col items-center justify-center py-16 text-center">
      <div class="text-6xl mb-4">💸</div>
      <h3 class="text-lg font-medium text-app-text mb-1">Belum ada pengeluaran</h3>
      <p class="text-sm text-app-muted">Pilih bulan lain atau tambah pengeluaran baru.</p>
      <button @click="openAddForm" class="mt-6 px-6 py-2.5 bg-app-primary rounded-xl text-white font-medium active:scale-95 transition-transform">Tambah Pengeluaran</button>
    </div>

    <!-- Card Stack List -->
    <div v-else class="space-y-3">
      <div v-for="item in store.items" :key="item.id" class="bg-app-card border border-app-border rounded-2xl p-4 shadow-[0_0_16px_rgba(99,102,241,0.03)] relative overflow-hidden group">
        <div class="flex justify-between items-start mb-2">
          <div>
            <h3 class="font-medium text-app-text text-[15px]">{{ item.name }} 
              <span v-if="item.is_from_recurring" class="inline-block transform -translate-y-0.5 ml-1 text-[10px] bg-app-secondary/20 text-app-secondary px-1.5 py-0.5 rounded-full">Rec</span>
            </h3>
            <p class="text-[11px] text-app-muted mt-0.5">{{ formatDate(item.date) }}</p>
          </div>
          <p class="font-mono text-[15px] font-bold text-app-secondary">{{ formatRupiah(item.amount) }}</p>
        </div>
        
        <div class="flex justify-between items-end mt-3 gap-2">
          <div class="flex flex-wrap gap-[6px]">
            <span class="px-2 py-0.5 rounded-full text-[11px] font-medium" :class="getCategoryClass(item.category)">
              {{ item.category }}
            </span>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-medium capitalize"
                  :class="item.type === 'debit' ? 'bg-[#FEF2F2] text-[#EF4444]' : 'bg-[#ECFDF5] text-[#10B981]'">
              {{ item.type }}
            </span>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-medium capitalize"
                  :class="(!item.status || item.status.toLowerCase() === 'paid') ? 'bg-[#ECFDF5] text-[#059669]' : 'bg-[#FFFBEB] text-[#D97706]'">
              {{ item.status || 'Paid' }}
            </span>
          </div>
          <div class="flex gap-2 shrink-0">
            <button @click="openEditForm(item)" class="w-8 h-8 rounded-full bg-app-primary/10 text-app-primary flex items-center justify-center active:scale-90 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button @click="confirmDelete(item)" class="w-8 h-8 rounded-full bg-app-danger/10 text-app-danger flex items-center justify-center active:scale-90 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Total Footer -->
    <div v-if="store.items.length > 0" class="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-4 mt-4 mb-6">
      <div class="flex justify-between items-center py-[6px]">
        <span class="text-[13px] text-[#64748B] font-medium">Total Debit</span>
        <span class="font-mono font-bold text-[15px] text-[#EF4444]">{{ formatRupiah(store.totalDebit) }}</span>
      </div>
      <div class="flex justify-between items-center py-[6px]">
        <span class="text-[13px] text-[#64748B] font-medium">Total Kredit</span>
        <span class="font-mono font-bold text-[15px] text-[#10B981]">{{ formatRupiah(store.totalKredit) }}</span>
      </div>
      <div class="flex justify-between items-center border-t border-[#E2E8F0] my-2 pt-2 pb-[6px]">
        <span class="text-[14px] font-bold text-[#1E293B]">Saldo</span>
        <span class="font-mono font-bold text-[18px]" :class="store.saldo >= 0 ? 'text-[#10B981]' : 'text-[#EF4444]'">
          {{ formatRupiah(store.saldo) }}
        </span>
      </div>
    </div>

    <!-- FAB Button -->
    <button @click="openAddForm" class="fixed bottom-20 right-4 w-14 h-14 bg-app-primary rounded-full shadow-[0_4px_24px_rgba(99,102,241,0.5)] flex items-center justify-center text-white active:scale-90 transition-transform z-40">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
    </button>

    <!-- Form Modal -->
    <transition name="slide-up">
      <ExpenseForm 
        v-if="showForm" 
        :item="selectedItem" 
        @close="closeForm" 
        @saved="onFormSaved"
      />
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useExpensesStore } from '@/stores/expenses'
import { useFormatting } from '@/composables/useFormatting'
import { useToast } from 'vue-toastification'
import ExpenseForm from '@/components/ExpenseForm.vue'

const store = useExpensesStore()
const { formatRupiah, formatDate, getMonthName } = useFormatting()
const toast = useToast()

const getCategoryClass = (category) => {
  switch(category) {
    case 'Gaji Pokok': 
    case 'Gaji': return 'bg-app-success/20 text-app-success'
    case 'Tunjangan': return 'bg-app-primary/20 text-app-primary'
    case 'BPJS': return 'bg-[#F59E0B]/20 text-[#F59E0B]'
    case 'Operasional': return 'bg-app-secondary/20 text-app-secondary'
    default: return 'bg-app-muted/20 text-app-muted'
  }
}

const today = new Date()
const selectedMonth = ref(today.getMonth() + 1)
const selectedYear = ref(today.getFullYear())

const months = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

// Generate last 5 years up to next 2 years
const years = Array.from({ length: 8 }, (_, i) => today.getFullYear() - 5 + i)

const showForm = ref(false)
const selectedItem = ref(null)

const fetchData = async () => {
    await store.fetchExpenses(selectedMonth.value, selectedYear.value)
}

onMounted(() => {
  fetchData()
})

const openAddForm = () => {
  selectedItem.value = null
  showForm.value = true
}

const openEditForm = (item) => {
  selectedItem.value = item
  showForm.value = true
}

const closeForm = () => {
  showForm.value = false
  selectedItem.value = null
}

const onFormSaved = () => {
  closeForm()
}

const confirmDelete = async (item) => {
  if (confirm(`Apakah Anda yakin ingin menghapus "${item.name}"?`)) {
    const res = await store.deleteExpense(item.id)
    if (res.success) {
      toast.success('Pengeluaran berhasil dihapus')
    } else {
      toast.error(`Gagal menghapus: ${res.error}`)
    }
  }
}

const generateFromRecurring = async () => {
    if (confirm(`Apakah Anda yakin ingin men-generate pengeluaran recurring untuk bulan ${getMonthName(selectedMonth.value)} ${selectedYear.value}?`)) {
        const res = await store.generateFromRecurring(selectedMonth.value, selectedYear.value)
        if (res.success) {
            toast.info(res.message)
        } else {
            toast.error(`Gagal generate: ${res.error}`)
        }
    }
}
</script>
