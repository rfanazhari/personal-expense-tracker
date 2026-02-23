<script setup>
import { ref, computed, watch, onMounted } from 'vue'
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

const { formatRupiah, getMonthName } = useFormatting()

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
      .select('*')
      .eq('month', props.month)
      .eq('year', props.year)
      .eq('user_id', user.id)
      .order('category', { ascending: true })
      .order('date', { ascending: true })

    if (fetchError) throw fetchError

    expenses.value = data || []
  } catch (e) {
    console.error('Error fetching expenses for recap:', e)
    error.value = e.message
  } finally {
    loading.value = false
  }
}

// Group expenses by category
const groupedExpenses = computed(() => {
  const groups = {}
  expenses.value.forEach(expense => {
    if (!groups[expense.category]) {
      groups[expense.category] = {
        name: expense.category,
        items: [],
        subtotal: 0
      }
    }
    groups[expense.category].items.push(expense)
    groups[expense.category].subtotal += Number(expense.amount)
  })

  // Convert object to array
  return Object.values(groups).sort((a, b) => a.name.localeCompare(b.name))
})

const grandTotal = computed(() => {
  return expenses.value.reduce((sum, expense) => sum + Number(expense.amount), 0)
})

watch(() => [props.month, props.year], () => {
  fetchExpenses()
}, { immediate: true })

</script>

<template>
  <div class="bg-app-card rounded-2xl shadow-[0_0_16px_rgba(99,102,241,0.03)] border border-app-border overflow-hidden">
    <!-- Header -->
    <div class="p-4 md:p-6 border-b border-app-border text-center">
      <h2 class="text-xl font-bold text-app-text tracking-wide">REKAP PENGELUARAN</h2>
      <p class="text-app-muted mt-1 text-sm">{{ getMonthName(props.month) }} {{ props.year }}</p>
    </div>

    <div v-if="loading" class="p-8 text-center text-app-muted">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-app-primary mx-auto mb-3"></div>
      Memuat data laporan...
    </div>

    <div v-else-if="error" class="p-8 text-center text-app-danger">
      {{ error }}
    </div>

    <div v-else-if="expenses.length === 0" class="p-8 text-center text-app-muted">
      Tidak ada data pengeluaran untuk periode ini.
    </div>

    <!-- Table -->
    <div v-else class="overflow-x-auto print:overflow-visible">
      <table class="min-w-[600px] w-full text-left border-collapse">
        <thead class="bg-[#1E293B] text-app-muted text-xs uppercase tracking-wider">
          <tr>
            <th class="py-3 px-4 font-semibold w-16 text-center">No</th>
            <th class="py-3 px-4 font-semibold">Nama Item</th>
            <th class="py-3 px-4 font-semibold w-1/4">Kategori</th>
            <th class="py-3 px-4 font-semibold w-1/4 text-right">Jumlah</th>
          </tr>
        </thead>
        <tbody class="text-sm">
          <template v-for="(group, groupIndex) in groupedExpenses" :key="group.name">
            <!-- Items in Category -->
            <tr v-for="(item, itemIndex) in group.items" :key="item.id" class="border-b border-[#1E293B]/30 hover:bg-[#1E293B]/50 transition-colors">
              <td class="py-3 px-4 text-center text-app-muted">{{ itemIndex === 0 ? groupIndex + 1 : '' }}</td>
              <td class="py-3 px-4 text-app-text">{{ item.name }}</td>
              <td class="py-3 px-4">
                <span v-if="itemIndex === 0" class="inline-flex items-center text-app-primary">
                  {{ group.name }}
                </span>
              </td>
              <td class="py-3 px-4 text-right font-mono font-medium text-app-secondary">{{ formatRupiah(item.amount) }}</td>
            </tr>
            
            <!-- Subtotal Row -->
            <tr class="bg-[#1E293B] border-b border-app-border">
              <td colspan="3" class="py-3 px-4 font-medium italic text-right text-app-muted">
                Subtotal {{ group.name }}
              </td>
              <td class="py-3 px-4 text-right font-mono font-bold text-app-muted">
                {{ formatRupiah(group.subtotal) }}
              </td>
            </tr>
          </template>
        </tbody>
        <tfoot>
          <tr class="bg-app-primary/20">
            <td colspan="3" class="py-4 px-4 font-bold uppercase text-right text-app-primary">
              Grand Total
            </td>
            <td class="py-4 px-4 text-right font-mono font-bold text-lg text-app-primary">
              {{ formatRupiah(grandTotal) }}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  </div>
</template>
