<template>
  <div class="fixed inset-0 z-[100] flex justify-center items-end bg-black/70 backdrop-blur-sm sm:items-center p-0 sm:p-4">
    <div class="bg-[#111827] w-full max-w-md rounded-t-[1.5rem] sm:rounded-[1.5rem] shadow-[0_-8px_32px_rgba(0,0,0,0.5)] relative flex flex-col max-h-[90vh] pb-safe animate-[slide-up_0.3s_ease-out]">
      <!-- Handle bar -->
      <div class="w-full flex justify-center pt-3 pb-2 sm:hidden flex-shrink-0 cursor-pointer" @click="$emit('close')">
        <div class="w-12 h-1.5 bg-slate-600 rounded-full"></div>
      </div>
      
      <div class="px-6 pb-4 pt-2 sm:pt-6 border-b border-app-border flex justify-between items-center shadow-sm flex-shrink-0">
        <h3 class="text-xl font-bold text-app-text">
          {{ isEdit ? 'Edit' : 'Tambah' }} Pengeluaran
        </h3>
        <button @click="$emit('close')" class="w-8 h-8 rounded-full bg-[#1E293B] flex items-center justify-center text-app-muted hover:text-white transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="p-6 overflow-y-auto flex-1 space-y-4">
        <!-- Tanggal -->
        <div class="space-y-1">
          <label class="block text-sm text-app-muted">Tanggal *</label>
          <input 
            v-model="form.date" 
            type="date" 
            required 
            class="w-full h-12 px-4 bg-[#1E293B] border border-[#334155] rounded-xl focus:border-app-primary focus:shadow-[0_0_12px_rgba(99,102,241,0.3)] outline-none text-app-text transition-all appearance-none"
          />
        </div>

        <!-- Dari Recurring -->
        <div v-if="!isEdit" class="space-y-1">
          <label class="block text-sm text-app-muted">Dari Recurring (Opsional)</label>
          <select 
            v-model="selectedRecurringId" 
            @change="handleRecurringChange"
            class="w-full h-12 px-4 bg-[#1E293B] border border-[#334155] rounded-xl focus:border-app-primary focus:shadow-[0_0_12px_rgba(99,102,241,0.3)] outline-none text-app-text transition-all appearance-none"
          >
            <option :value="null">-- Tidak pilih recurring --</option>
            <option v-for="item in recurringStore.items" :key="item.id" :value="item.id">
              {{ item.name }} ({{ formatRupiah(item.estimated_amount) }})
            </option>
          </select>
        </div>

        <!-- Tipe (Debit / Kredit) -->
        <div class="space-y-1">
          <label class="block text-sm text-app-muted">Tipe *</label>
          <div class="flex gap-2">
            <button 
              type="button"
              @click="form.type = 'debit'"
              :class="form.type === 'debit' ? 'bg-[#EF4444] text-white border-[#EF4444]' : 'bg-[#F1F5F9] text-[#94A3B8] border-[#E2E8F0]'"
              class="flex-1 h-12 rounded-xl font-medium border transition-colors flex items-center justify-center"
            >
              Debit
            </button>
            <button 
              type="button"
              @click="form.type = 'kredit'"
              :class="form.type === 'kredit' ? 'bg-[#10B981] text-white border-[#10B981]' : 'bg-[#F1F5F9] text-[#94A3B8] border-[#E2E8F0]'"
              class="flex-1 h-12 rounded-xl font-medium border transition-colors flex items-center justify-center"
            >
              Kredit
            </button>
          </div>
        </div>

        <!-- Nama Item -->
        <div class="space-y-1">
          <label class="block text-sm text-app-muted">Nama Item *</label>
          <input 
            v-model="form.name" 
            type="text" 
            required 
            class="w-full h-12 px-4 bg-[#1E293B] border border-[#334155] rounded-xl focus:border-app-primary focus:shadow-[0_0_12px_rgba(99,102,241,0.3)] outline-none text-app-text transition-all placeholder-slate-500"
            placeholder="Contoh: Belanja Bulanan"
          />
        </div>

        <!-- Kategori -->
        <div class="space-y-1">
          <label class="block text-sm text-app-muted">Kategori *</label>
          <select 
            v-model="form.category" 
            required
            class="w-full h-12 px-4 bg-[#1E293B] border border-[#334155] rounded-xl focus:border-app-primary focus:shadow-[0_0_12px_rgba(99,102,241,0.3)] outline-none text-app-text transition-all appearance-none"
          >
            <option value="" disabled>Pilih Kategori</option>
            <option v-for="cat in categories" :key="cat" :value="cat">
              {{ cat }}
            </option>
          </select>
        </div>

        <!-- Nominal -->
        <div class="space-y-1">
          <label class="block text-sm text-app-muted">Nominal *</label>
          <input 
            v-model="displayAmount" 
            @blur="formatAmount"
            type="text" 
            inputmode="numeric"
            required 
            class="w-full h-12 px-4 bg-[#1E293B] border border-[#334155] rounded-xl focus:border-app-primary focus:shadow-[0_0_12px_rgba(99,102,241,0.3)] outline-none text-app-text font-mono font-medium transition-all placeholder-slate-500"
            placeholder="Rp 0"
          />
        </div>

        <!-- Status (Paid / Unpaid) -->
        <div class="space-y-1">
          <label class="block text-sm text-app-muted">Status *</label>
          <div class="flex gap-2">
            <button 
              type="button"
              @click="form.status = 'paid'"
              :class="form.status === 'paid' ? 'bg-[#10B981] text-white border-[#10B981]' : 'bg-[#F1F5F9] text-[#94A3B8] border-[#E2E8F0]'"
              class="flex-1 h-12 rounded-xl font-medium border transition-colors flex items-center justify-center"
            >
              Paid
            </button>
            <button 
              type="button"
              @click="form.status = 'unpaid'"
              :class="form.status === 'unpaid' ? 'bg-[#F59E0B] text-white border-[#F59E0B]' : 'bg-[#F1F5F9] text-[#94A3B8] border-[#E2E8F0]'"
              class="flex-1 h-12 rounded-xl font-medium border transition-colors flex items-center justify-center"
            >
              Unpaid
            </button>
          </div>
        </div>

        <!-- Keterangan -->
        <div class="space-y-1 pb-4">
          <label class="block text-sm text-app-muted">Keterangan</label>
          <textarea 
            v-model="form.description" 
            rows="3"
            class="w-full p-4 bg-[#1E293B] border border-[#334155] rounded-xl focus:border-app-primary focus:shadow-[0_0_12px_rgba(99,102,241,0.3)] outline-none text-app-text transition-all placeholder-slate-500 resize-none"
            placeholder="Tambahkan keterangan (opsional)"
          ></textarea>
        </div>
      </form>

      <div class="p-6 border-t border-app-border flex-shrink-0 space-y-3 bg-[#111827] rounded-b-[1.5rem]">
        <button 
          @click="handleSubmit"
          :disabled="store.loading"
          class="w-full h-12 bg-gradient-to-r from-app-primary to-app-primaryHover text-white rounded-xl font-medium active:scale-95 transition-transform flex items-center justify-center disabled:opacity-50"
        >
          <svg v-if="store.loading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Simpan
        </button>
        <button 
          type="button" 
          @click="$emit('close')"
          :disabled="store.loading"
          class="w-full h-12 bg-transparent border border-app-primary text-app-primary rounded-xl font-medium active:scale-95 transition-transform disabled:opacity-50"
        >
          Batal
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useExpensesStore } from '@/stores/expenses'
import { useRecurringStore } from '@/stores/recurring'
import { useToast } from 'vue-toastification'
import { useFormatting } from '@/composables/useFormatting'

const props = defineProps({
  item: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'saved'])

const store = useExpensesStore()
const recurringStore = useRecurringStore()
const toast = useToast()
const { formatRupiah } = useFormatting()

const categories = [
  'Gaji Pokok',
  'Tabungan',
  'Tunjangan',
  'THR',
  'BPJS',
  'Operasional',
  'Lembur',
  'Bonus',
  'Service Kendaraan',
  'Cicilan Bank',
  'Cicilan Kartu Kredit',
  'Cicilan KPR',
  'Cicilan Paylater',
  'Cicilan Lainnya',
  'Investasi',
  'Asuransi',
  'Pendidikan',
  'Kesehatan',
  'Transportasi',
  'Gadai',
  'Internet',
  'Pulsa',
  'Token Listrik',
  'Amal Sodakoh',
  'PAM',
  'Sampah',
  'Pajak',
  'Zakat',
  'Lainnya'
]

const getTodayFormatted = () => {
    const today = new Date();
    // Adjust logic to properly pad month and day
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

const form = ref({
  date: getTodayFormatted(),
  type: 'debit',
  name: '',
  category: '',
  amount: 0,
  status: 'paid',
  description: '',
  is_from_recurring: false,
  recurring_id: null
})

const selectedRecurringId = ref(null)
const displayAmount = ref('')
const isEdit = computed(() => !!props.item)

const handleRecurringChange = () => {
    if (selectedRecurringId.value) {
        const item = recurringStore.items.find(i => i.id === selectedRecurringId.value)
        if (item) {
            form.value.type = item.type || 'debit'
            form.value.name = item.name
            form.value.category = item.category
            form.value.amount = item.estimated_amount
            form.value.status = item.default_status || 'paid'
            form.value.is_from_recurring = true
            form.value.recurring_id = item.id
            displayAmount.value = formatRupiah(item.estimated_amount)
        }
    } else {
        form.value.is_from_recurring = false
        form.value.recurring_id = null
    }
}

const initForm = () => {
  if (props.item) {
    form.value = {
      date: props.item.date,
      type: props.item.type || 'debit',
      name: props.item.name,
      category: props.item.category,
      amount: props.item.amount || 0,
      status: props.item.status || 'paid',
      description: props.item.description || '',
      is_from_recurring: props.item.is_from_recurring || false,
      recurring_id: props.item.recurring_id || null
    }
    displayAmount.value = formatRupiah(props.item.amount || 0)
    selectedRecurringId.value = props.item.recurring_id || null
  } else {
    form.value = {
      date: getTodayFormatted(),
      type: 'debit',
      name: '',
      category: '',
      amount: 0,
      status: 'paid',
      description: '',
      is_from_recurring: false,
      recurring_id: null
    }
    displayAmount.value = ''
    selectedRecurringId.value = null
  }
}

watch(() => props.item, initForm, { deep: true })

onMounted(async () => {
    initForm()
    if (!isEdit.value && recurringStore.items.length === 0) {
        await recurringStore.fetchItems()
    }
})

const parseAmount = (val) => {
  if (!val) return 0
  const parsed = parseInt(String(val).replace(/[^0-9]/g, ''))
  return isNaN(parsed) ? 0 : parsed
}

const formatAmount = () => {
  const amount = parseAmount(displayAmount.value)
  form.value.amount = amount
  displayAmount.value = formatRupiah(amount)
}

const handleSubmit = async () => {
  if (!form.value.name || !form.value.category || !form.value.date) {
    toast.error('Tanggal, Nama Item, dan Kategori wajib diisi')
    return
  }

  form.value.amount = parseAmount(displayAmount.value)

  // parse date to save month, year
  const dateSplit = form.value.date.split('-')
  const payload = {
      ...form.value,
      month: parseInt(dateSplit[1], 10),
      year: parseInt(dateSplit[0], 10)
  }

  let res
  if (isEdit.value) {
    res = await store.updateExpense(props.item.id, payload)
  } else {
    res = await store.addExpense(payload)
  }

  if (res.success) {
    toast.success(`Pengeluaran berhasil di${isEdit.value ? 'perbarui' : 'tambah'}`)
    emit('saved')
  } else {
    toast.error(`Gagal: ${res.error}`)
  }
}
</script>
