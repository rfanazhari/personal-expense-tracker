<script setup>
import { ref, watch, computed } from 'vue'
import { supabase } from '@/lib/supabase'
import { useFormatting } from '@/composables/useFormatting'
import { Bar } from 'vue-chartjs'
import { 
  Chart as ChartJS, 
  Title, 
  Tooltip, 
  Legend, 
  BarElement, 
  LineElement, 
  PointElement, 
  LineController, 
  CategoryScale, 
  LinearScale 
} from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, BarElement, LineElement, PointElement, LineController, CategoryScale, LinearScale)

const props = defineProps({
  year: {
    type: Number,
    required: true
  }
})

const { formatRupiah, getMonthName } = useFormatting()

const loading = ref(false)
const monthsData = ref([])

const fetchProjection = async () => {
  loading.value = true
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError) throw userError

    const { data, error } = await supabase
      .from('expenses')
      .select('month, year, amount, type, description, date')
      .eq('year', props.year)
      .eq('user_id', user.id)
      .order('date', { ascending: true })

    if (error) throw error

    // process data per bulan
    let runningTotal = 0
    let lastSaldo = 0
    let lastDebit = 0
    let lastKredit = 0

    const monthlyData = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1
      const monthExpenses = data.filter(e => e.month === month)

      const totalDebit = monthExpenses
        .filter(e => e.type === 'debit')
        .reduce((sum, e) => sum + Number(e.amount), 0)

      if (totalDebit !== 0) {
        lastDebit = totalDebit
      }

      const totalKredit = monthExpenses
        .filter(e => e.type === 'kredit')
        .reduce((sum, e) => sum + Number(e.amount), 0)

      if (totalKredit !== 0) {
        lastKredit = totalKredit
      }

      const saldo = totalKredit - totalDebit

      // akumulasi adalah running total
      if (saldo !== 0) {
        lastSaldo = saldo
      }
      runningTotal += saldo !== 0 ? saldo : lastSaldo

      return {
        month,
        monthName: getMonthName(month),
        totalDebit: totalDebit !== 0 ? totalDebit : lastDebit,
        totalKredit: totalKredit !== 0 ? totalKredit : lastKredit,
        saldo: saldo !== 0 ? saldo : lastSaldo,
        akumulasi: runningTotal,
        hasData: monthExpenses.length > 0
      }
    })

    monthsData.value = monthlyData

  } catch (error) {
    console.error('Error fetching projection:', error)
  } finally {
    loading.value = false
  }
}

watch(() => props.year, fetchProjection, { immediate: true })

const isCurrentMonth = (m) => {
  const d = new Date()
  return d.getMonth() + 1 === m && String(d.getFullYear()) === String(props.year)
}

const totalDebitTahunIni = computed(() => monthsData.value.reduce((sum, m) => sum + m.totalDebit, 0))
const totalKreditTahunIni = computed(() => monthsData.value.reduce((sum, m) => sum + m.totalKredit, 0))
const saldoAkhir = computed(() => monthsData.value[monthsData.value.length - 1].akumulasi)

const chartData = computed(() => {
  return {
    labels: monthsData.value.map(d => d.monthName.substring(0, 3)),
    datasets: [
      {
        type: 'line',
        label: 'Akumulasi',
        borderColor: '#6366F1', // Indigo
        backgroundColor: '#6366F1',
        borderWidth: 2,
        pointBackgroundColor: '#fff',
        pointBorderColor: '#6366F1',
        pointBorderWidth: 2,
        pointRadius: 4,
        fill: false,
        tension: 0.3,
        yAxisID: 'y1',
        data: monthsData.value.map(d => d.akumulasi)
      },
      {
        type: 'bar',
        label: 'Debit',
        backgroundColor: '#EF4444', // Red
        data: monthsData.value.map(d => d.totalDebit),
        borderRadius: 4,
        yAxisID: 'y'
      },
      {
        type: 'bar',
        label: 'Kredit',
        backgroundColor: '#10B981', // Emerald
        data: monthsData.value.map(d => d.totalKredit),
        borderRadius: 4,
        yAxisID: 'y'
      }
    ]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false,
  },
  scales: {
    x: {
      grid: {
        color: '#E2E8F0',
        drawBorder: false
      },
      ticks: {
        color: '#64748B'
      }
    },
    y: {
      type: 'linear',
      display: true,
      position: 'left',
      grid: {
        color: '#E2E8F0',
        drawBorder: false
      },
      ticks: {
        color: '#64748B',
        callback: function(value) {
          if (value === 0) return '0';
          if (Math.abs(value) >= 1000000) return (value / 1000000) + 'jt';
          if (Math.abs(value) >= 1000) return (value / 1000) + 'k';
          return value;
        }
      }
    },
    y1: {
      type: 'linear',
      display: true,
      position: 'right',
      grid: {
        drawOnChartArea: false // only draw grid lines for one axis
      },
      ticks: {
        color: '#6366F1',
        callback: function(value) {
          if (value === 0) return '0';
          if (Math.abs(value) >= 1000000) return (value / 1000000) + 'jt';
          if (Math.abs(value) >= 1000) return (value / 1000) + 'k';
          return value;
        }
      }
    }
  },
  plugins: {
    legend: {
      labels: {
        color: '#475569',
        font: { family: 'inherit', weight: '500' },
        usePointStyle: true,
        boxWidth: 8
      }
    },
    tooltip: {
      backgroundColor: '#1E293B',
      titleColor: '#F8FAFC',
      bodyColor: '#CBD5E1',
      borderColor: '#334155',
      borderWidth: 1,
      padding: 12,
      callbacks: {
        label: function(context) {
          let label = context.dataset.label || '';
          if (label) {
            label += ': ';
          }
          if (context.parsed.y !== null) {
            label += formatRupiah(context.parsed.y);
          }
          return label;
        }
      }
    }
  }
}
</script>

<template>
  <div class="bg-white rounded-2xl shadow-[0_0_16px_rgba(99,102,241,0.03)] border border-slate-200 overflow-hidden">
    <!-- Summary Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 md:p-6 border-b border-slate-200 bg-[#F8FAFC]">
      <div class="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
        <h3 class="text-sm font-medium text-slate-500 mb-1">Total Debit Tahun Ini</h3>
        <p class="text-2xl font-mono font-bold text-[#EF4444]">{{ loading ? '...' : formatRupiah(totalDebitTahunIni) }}</p>
      </div>
      <div class="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
        <h3 class="text-sm font-medium text-slate-500 mb-1">Total Kredit Tahun Ini</h3>
        <p class="text-2xl font-mono font-bold text-[#10B981]">{{ loading ? '...' : formatRupiah(totalKreditTahunIni) }}</p>
      </div>
      <div class="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
        <h3 class="text-sm font-medium text-slate-500 mb-1">Saldo Akhir</h3>
        <p class="text-2xl font-mono font-bold text-[#6366F1]">{{ loading ? '...' : formatRupiah(saldoAkhir) }}</p>
      </div>
    </div>

    <!-- Chart -->
    <div class="p-4 md:p-6 border-b border-slate-200 bg-white">
      <h3 class="text-lg font-bold text-slate-800 mb-6">Grafik Arus Kas</h3>
      <div class="h-[300px] w-full">
        <Bar v-if="!loading" :data="chartData" :options="chartOptions" />
        <div v-else class="h-full w-full flex items-center justify-center">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
        </div>
      </div>
    </div>

    <!-- Data Table -->
    <div class="overflow-x-auto print:overflow-visible">
      <table class="min-w-[1000px] w-full text-left border-collapse whitespace-nowrap">
        <thead class="bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-wider font-semibold">
          <tr>
            <th class="py-3 px-4 border-b border-slate-200 w-24">Bulan</th>
            <th class="py-3 px-4 text-right border-b border-slate-200">Total Debit</th>
            <th class="py-3 px-4 text-right border-b border-slate-200">Total Kredit</th>
            <th class="py-3 px-4 text-right border-b border-slate-200">Saldo</th>
            <th class="py-3 px-4 text-right border-b border-slate-200">Akumulasi</th>
          </tr>
        </thead>
        <tbody class="text-sm">
          <tr v-if="loading">
            <td colspan="5" class="px-6 py-8 text-center text-slate-500">
              <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-500 mx-auto mb-2"></div>
              Memuat data rekap tahunan...
            </td>
          </tr>
          <template v-else>
            <tr 
              v-for="(item, index) in monthsData" 
              :key="item.month" 
              :class="[
                isCurrentMonth(item.month) ? 'bg-[#EEF2FF]' : 'bg-white',
                'hover:bg-[#F8FAFC] transition-colors border-b border-slate-100'
              ]"
            >
              <td class="px-4 py-3 font-medium text-slate-700">
                {{ item.monthName }}
              </td>
              <td class="px-4 py-3 text-right font-mono" :class="item.totalDebit > 0 ? 'text-[#EF4444]' : 'text-slate-400'">
                {{ item.totalDebit > 0 ? formatRupiah(item.totalDebit) : '-' }}
              </td>
              <td class="px-4 py-3 text-right font-mono" :class="item.totalKredit > 0 ? 'text-[#10B981]' : 'text-slate-400'">
                {{ item.totalKredit > 0 ? formatRupiah(item.totalKredit) : '-' }}
              </td>
              <td class="px-4 py-3 text-right font-mono font-medium" :class="item.saldo >= 0 ? 'text-[#10B981]' : 'text-[#EF4444]'">
                {{ formatRupiah(item.saldo) }}
              </td>
              <td class="px-4 py-3 text-right font-mono font-bold text-[#6366F1]">
                {{ formatRupiah(item.akumulasi) }}
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </div>
</template>

