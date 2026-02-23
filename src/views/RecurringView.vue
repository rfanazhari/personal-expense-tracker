<template>
  <div class="p-4 space-y-6 pb-24 relative min-h-screen">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-app-text">Recurring Items</h1>
    </div>

    <!-- Loading State -->
    <div v-if="store.loading && store.items.length === 0" class="flex flex-col space-y-3">
      <div v-for="i in 3" :key="i" class="h-20 bg-app-border animate-pulse rounded-2xl"></div>
    </div>

    <!-- Empty State -->
    <div v-else-if="store.items.length === 0" class="flex flex-col items-center justify-center py-16 text-center">
      <div class="text-6xl mb-4">🔁</div>
      <h3 class="text-lg font-medium text-app-text mb-1">Belum ada item recurring</h3>
      <p class="text-sm text-app-muted mb-6">Tambahkan pengeluaran rutin pertama Anda.</p>
      <button 
        @click="openAddForm"
        class="px-6 py-2.5 bg-app-primary rounded-xl text-white font-medium active:scale-95 transition-transform"
      >
        + Tambah Item
      </button>
    </div>

    <!-- Data List (Mobile Cards) -->
    <div v-else class="space-y-3">
      <div 
        v-for="item in store.items" 
        :key="item.id"
        class="bg-app-card border border-app-border rounded-2xl p-4 shadow-[0_0_16px_rgba(99,102,241,0.03)] relative overflow-hidden group"
      >
        <div class="flex justify-between items-start mb-2">
          <div>
            <h3 class="font-medium text-app-text text-[15px]">{{ item.name }}</h3>
          </div>
          <p class="font-mono text-[15px] font-bold text-app-secondary">{{ formatRupiah(item.estimated_amount) }}</p>
        </div>
        
        <p v-if="item.description" class="text-[12px] text-app-muted mb-3 line-clamp-2">{{ item.description }}</p>
        
        <div class="flex justify-between items-end mt-2">
          <span class="px-2.5 py-1 rounded-full text-[10px] font-medium" :class="getCategoryClass(item.category)">
            {{ item.category }}
          </span>
          <div class="flex gap-2">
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

    <!-- FAB Button -->
    <button @click="openAddForm" class="fixed bottom-20 right-4 w-14 h-14 bg-app-primary rounded-full shadow-[0_4px_24px_rgba(99,102,241,0.5)] flex items-center justify-center text-white active:scale-90 transition-transform z-40">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
    </button>

    <!-- Form Modal -->
    <transition name="slide-up">
      <RecurringForm 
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
import { useRecurringStore } from '@/stores/recurring'
import { useFormatting } from '@/composables/useFormatting'
import { useToast } from 'vue-toastification'
import RecurringForm from '@/components/RecurringForm.vue'

const store = useRecurringStore()
const { formatRupiah } = useFormatting()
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

const showForm = ref(false)
const selectedItem = ref(null)

onMounted(async () => {
  await store.fetchItems()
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
    const res = await store.deleteItem(item.id)
    if (res.success) {
      toast.success('Item berhasil dihapus')
    } else {
      toast.error(`Gagal menghapus: ${res.error}`)
    }
  }
}
</script>
