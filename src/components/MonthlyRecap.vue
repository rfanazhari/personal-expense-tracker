<script setup>
import { ref, computed, watch } from 'vue'
import { supabase } from '@/lib/supabase'
import { useFormatting } from '@/composables/useFormatting'

const props = defineProps({
  month: {
    type: Number,
    required: true
  },
  year: {
    type: Number,
    required: true
  }
})

const { formatRupiah, formatDate, getMonthName } = useFormatting()

const expenses = ref([])
const loading = ref(false)
const error = ref(null)

const fetchExpenses = async () => {
  loading.value = true
  error.value = null
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("User not authenticated")

    const { data, error: fetchError } = await supabase
      .from('expenses')
      .select('id, name, category, type, status, amount, date, description')
      .eq('month', props.month)
      .eq('year', props.year)
      .eq('user_id', user.id)
      .order('date', { ascending: true })
      .order('created_at', { ascending: true })

    if (fetchError) throw fetchError

    expenses.value = data || []
  } catch (e) {
    console.error('Error fetching expenses for recap:', e)
    error.value = e.message
  } finally {
    loading.value = false
  }
}

const totalDebit = computed(() => {
  return expenses.value.filter(e => e.type === 'debit').reduce((sum, e) => sum + Number(e.amount), 0)
})

const totalKredit = computed(() => {
  return expenses.value.filter(e => e.type === 'kredit').reduce((sum, e) => sum + Number(e.amount), 0)
})

const saldo = computed(() => {
  return totalKredit.value - totalDebit.value
})

watch(() => [props.month, props.year], () => {
  fetchExpenses()
}, { immediate: true })

</script>

<template>
  <div class="flex flex-col gap-4 flex-1 h-full w-full">
    <!-- Header Rekap -->
    <div class="bg-[linear-gradient(135deg,#6366F1,#22D3EE)] rounded-[16px] p-[20px] print:rounded-none">
      <h2 class="text-[16px] font-[700] text-white tracking-[1.5px] text-center m-0">REKAP PENGELUARAN</h2>
      <p class="text-[13px] text-[rgba(255,255,255,0.8)] text-center mt-[4px] m-0">{{ getMonthName(props.month) }} {{ props.year }}</p>
    </div>

    <!-- Loading / Error States -->
    <div v-if="loading" class="p-8 text-center text-slate-500 bg-white rounded-xl border border-[#E2E8F0]">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mx-auto mb-3"></div>
      Memuat data laporan...
    </div>

    <div v-else-if="error" class="p-8 text-center text-[#EF4444] bg-white rounded-xl border border-[#E2E8F0]">
      {{ error }}
    </div>

    <!-- Empty State -->
    <div v-else-if="expenses.length === 0" class="bg-[#FFFFFF] rounded-[12px] border border-[#E2E8F0] py-[40px] text-center">
      <div class="text-[40px] mb-2 leading-none text-center">📭</div>
      <p class="text-[14px] text-[#94A3B8] m-0 text-center">Belum ada transaksi bulan ini</p>
    </div>

    <!-- Table -->
    <div v-else class="overflow-x-auto rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-[inset_-8px_0_8px_-8px_rgba(0,0,0,0.1)] print:border-none print:shadow-none print:rounded-none">
      <table class="w-full min-w-[600px] text-left border-collapse print:min-w-0 print:w-full font-sans">
        <thead>
          <tr>
            <th class="hidden md:table-cell bg-[#F8FAFC] border-b-[2px] border-[#E2E8F0] text-[11px] font-[600] text-[#64748B] uppercase tracking-[0.5px] p-[10px_12px] w-[40px] text-center print:table-cell">No</th>
            <th class="bg-[#F8FAFC] border-b-[2px] border-[#E2E8F0] text-[11px] font-[600] text-[#64748B] uppercase tracking-[0.5px] p-[10px_12px] w-[110px]">Tanggal</th>
            <th class="bg-[#F8FAFC] border-b-[2px] border-[#E2E8F0] text-[11px] font-[600] text-[#64748B] uppercase tracking-[0.5px] p-[10px_12px] auto">Keterangan</th>
            <th class="bg-[#F8FAFC] border-b-[2px] border-[#E2E8F0] text-[11px] font-[600] text-[#64748B] uppercase tracking-[0.5px] p-[10px_12px] w-[130px] text-right">Debit (Rp)</th>
            <th class="bg-[#F8FAFC] border-b-[2px] border-[#E2E8F0] text-[11px] font-[600] text-[#64748B] uppercase tracking-[0.5px] p-[10px_12px] w-[130px] text-right">Kredit (Rp)</th>
            <th class="bg-[#F8FAFC] border-b-[2px] border-[#E2E8F0] text-[11px] font-[600] text-[#64748B] uppercase tracking-[0.5px] p-[10px_12px] w-[80px] text-center">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in expenses" :key="item.id" class="border-b border-[#F1F5F9] hover:bg-[#F8FAFC] group text-[13px] print:text-[11px]">
            <td class="hidden md:table-cell text-[#94A3B8] text-center p-[12px] print:table-cell">{{ index + 1 }}</td>
            <td class="text-[#64748B] text-[11px] md:text-[12px] p-[12px] print:text-[11px]">{{ formatDate(item.date) }}</td>
            <td class="text-[#1E293B] font-[500] p-[12px]">{{ item.name }}</td>
            <td class="text-right p-[12px] font-mono font-[600]">
              <span v-if="item.type === 'debit'" class="text-[#EF4444]">{{ formatRupiah(item.amount) }}</span>
              <span v-else class="text-[#CBD5E1]">–</span>
            </td>
            <td class="text-right p-[12px] font-mono font-[600]">
              <span v-if="item.type === 'kredit'" class="text-[#10B981]">{{ formatRupiah(item.amount) }}</span>
              <span v-else class="text-[#CBD5E1]">–</span>
            </td>
            <td class="text-center p-[12px]">
              <span v-if="item.status === 'Paid' || item.status === 'paid'" class="inline-block bg-[#ECFDF5] text-[#059669] rounded-full px-2 py-0.5 text-[11px] text-center">
                Paid
              </span>
              <span v-else class="inline-block bg-[#FFFBEB] text-[#D97706] rounded-full px-2 py-0.5 text-[11px] text-center">
                Unpaid
              </span>
            </td>
          </tr>
        </tbody>
        <tfoot class="print:text-[11px]">
          <!-- Total Debit Row -->
          <tr class="bg-[#FEF2F2] border-t-[2px] border-[#E2E8F0]">
            <td class="hidden md:table-cell p-[12px] print:table-cell"></td>
            <td colspan="2" class="p-[12px] font-[600] text-[#EF4444]">Total Debit</td>
            <td class="p-[12px] text-right font-mono font-[700] text-[#EF4444]">{{ formatRupiah(totalDebit) }}</td>
            <td colspan="2" class="p-[12px]"></td>
          </tr>
          <!-- Total Kredit Row -->
          <tr class="bg-[#ECFDF5]">
            <td class="hidden md:table-cell p-[12px] print:table-cell"></td>
            <td colspan="2" class="p-[12px] font-[600] text-[#10B981]">Total Kredit</td>
            <td class="p-[12px]"></td>
            <td class="p-[12px] text-right font-mono font-[700] text-[#10B981]">{{ formatRupiah(totalKredit) }}</td>
            <td class="p-[12px]"></td>
          </tr>
          <!-- Saldo Row -->
          <tr class="bg-[#EEF2FF] border-t-[2px] border-[#C7D2FE]">
            <td class="hidden md:table-cell p-[12px] print:table-cell"></td>
            <td colspan="2" class="p-[12px] font-[700] text-[#4338CA] text-[14px]">Saldo</td>
            <td class="p-[12px]"></td>
            <td class="p-[12px] text-right font-mono font-[700] text-[16px]" :class="saldo >= 0 ? 'text-[#10B981]' : 'text-[#EF4444]'">
              {{ formatRupiah(saldo) }}
            </td>
            <td class="p-[12px]"></td>
          </tr>
        </tfoot>
      </table>
    </div>
  </div>
</template>

<style>
@media print {
  /* Sembunyikan elemen UI di print */
  nav, .navbar, .tab-selector, footer, button, .fab, .print-btn {
    display: none !important;
  }
  
  /* Ukuran halaman */
  @page {
    margin: 1cm;
  }
  
  /* Paksa background tampil saat diprint, Chrome/Safari/Firefox */
  body {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}
</style>
