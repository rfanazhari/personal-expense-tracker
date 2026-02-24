<template>
  <div class="fixed inset-0 z-[100] flex justify-center items-end bg-black/70 backdrop-blur-sm sm:items-center p-0 sm:p-4">
    <div class="bg-[#111827] w-full max-w-md rounded-t-[1.5rem] sm:rounded-[1.5rem] shadow-[0_-8px_32px_rgba(0,0,0,0.5)] relative flex flex-col max-h-[90vh] pb-safe animate-[slide-up_0.3s_ease-out]">
      <!-- Handle bar -->
      <div class="w-full flex justify-center pt-3 pb-2 sm:hidden flex-shrink-0 cursor-pointer" @click="$emit('close')">
        <div class="w-12 h-1.5 bg-slate-600 rounded-full"></div>
      </div>
      
      <div class="px-6 pb-4 pt-2 sm:pt-6 border-b border-app-border flex justify-between items-center shadow-sm flex-shrink-0">
        <h3 class="text-xl font-bold text-app-text">
          {{ isEdit ? 'Edit' : 'Tambah' }} Item Recurring
        </h3>
        <button @click="$emit('close')" class="w-8 h-8 rounded-full bg-[#1E293B] flex items-center justify-center text-app-muted hover:text-white transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="p-6 overflow-y-auto flex-1 space-y-4">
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
            placeholder="Contoh: Gaji Pokok"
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

        <!-- Estimasi Nominal -->
        <div class="space-y-1">
          <label class="block text-sm text-app-muted">Estimasi Nominal *</label>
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

        <!-- Status Default (Paid / Unpaid) -->
        <div class="space-y-1">
          <label class="block text-sm text-app-muted">Status Default *</label>
          <div class="flex gap-2">
            <button 
              type="button"
              @click="form.default_status = 'paid'"
              :class="form.default_status === 'paid' ? 'bg-[#10B981] text-white border-[#10B981]' : 'bg-[#F1F5F9] text-[#94A3B8] border-[#E2E8F0]'"
              class="flex-1 h-12 rounded-xl font-medium border transition-colors flex items-center justify-center"
            >
              Paid
            </button>
            <button 
              type="button"
              @click="form.default_status = 'unpaid'"
              :class="form.default_status === 'unpaid' ? 'bg-[#F59E0B] text-white border-[#F59E0B]' : 'bg-[#F1F5F9] text-[#94A3B8] border-[#E2E8F0]'"
              class="flex-1 h-12 rounded-xl font-medium border transition-colors flex items-center justify-center"
            >
              Unpaid
            </button>
          </div>
          <p class="text-xs text-app-muted mt-1">Status ini akan dipakai saat generate ke bulan baru</p>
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

const store = useRecurringStore()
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

const form = ref({
  type: 'debit',
  name: '',
  category: '',
  estimated_amount: 0,
  default_status: 'paid',
  description: ''
})

const displayAmount = ref('')
const isEdit = computed(() => !!props.item)

const initForm = () => {
  if (props.item) {
    form.value = {
      type: props.item.type || 'debit',
      name: props.item.name,
      category: props.item.category,
      estimated_amount: props.item.estimated_amount || 0,
      default_status: props.item.default_status || 'paid',
      description: props.item.description || ''
    }
    displayAmount.value = formatRupiah(props.item.estimated_amount || 0)
  } else {
    form.value = {
      type: 'debit',
      name: '',
      category: '',
      estimated_amount: 0,
      default_status: 'paid',
      description: ''
    }
    displayAmount.value = ''
  }
}

watch(() => props.item, initForm, { deep: true })

onMounted(() => {
  initForm()
})

const parseAmount = (val) => {
  if (!val) return 0
  const parsed = parseInt(val.replace(/[^0-9]/g, ''))
  return isNaN(parsed) ? 0 : parsed
}

const formatAmount = () => {
  const amount = parseAmount(displayAmount.value)
  form.value.estimated_amount = amount
  displayAmount.value = formatRupiah(amount)
}

const handleSubmit = async () => {
  if (!form.value.name || !form.value.category) {
    toast.error('Nama Item dan Kategori wajib diisi')
    return
  }

  form.value.estimated_amount = parseAmount(displayAmount.value)

  let res
  if (isEdit.value) {
    res = await store.updateItem(props.item.id, form.value)
  } else {
    res = await store.addItem(form.value)
  }

  if (res.success) {
    toast.success(`Item recurring berhasil di${isEdit.value ? 'perbarui' : 'tambah'}`)
    emit('saved')
  } else {
    toast.error(`Gagal: ${res.error}`)
  }
}
</script>
