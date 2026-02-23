<script setup>
import { ref, watch, computed } from 'vue'
import { supabase } from '@/lib/supabase'
import { useFormatting } from '@/composables/useFormatting'
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

const props = defineProps({
  year: {
    type: Number,
    required: true
  }
})

const { formatRupiah, getMonthName } = useFormatting()

const loading = ref(false)
const projectionData = ref([])
const totalYTD = ref(0)
const projectedFullYear = ref(0)
const averagePerMonth = ref(0)

const fetchProjection = async () => {
  loading.value = true
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError) throw userError

    const { data, error } = await supabase
      .from('expenses')
      .select('month, amount')
      .eq('year', props.year)
      .eq('user_id', user.id)

    if (error) throw error

    // aggregate
    let totalActual = 0
    let actualCount = 0

    const grouped = data.reduce((acc, curr) => {
        if (!acc[curr.month]) acc[curr.month] = 0;
        acc[curr.month] += Number(curr.amount);
        return acc;
    }, {});

    const actualMonthsData = Object.keys(grouped).map(Number)
    actualCount = actualMonthsData.length
    
    Object.values(grouped).forEach(amount => {
        totalActual += amount
    })

    totalYTD.value = totalActual
    const average = actualCount > 0 ? (totalActual / actualCount) : 0
    averagePerMonth.value = average

    const result = []
    let totalProjected = 0

    for (let m = 1; m <= 12; m++) {
      if (grouped[m] !== undefined) {
        result.push({
          month: m,
          monthName: getMonthName(m),
          amountActual: grouped[m],
          amountProjected: 0,
          isActual: true
        })
        totalProjected += grouped[m]
      } else {
        const projVal = actualCount > 0 ? average : 0;
        result.push({
          month: m,
          monthName: getMonthName(m),
          amountActual: 0,
          amountProjected: projVal,
          isActual: false
        })
        totalProjected += projVal
      }
    }

    projectedFullYear.value = totalProjected
    projectionData.value = result

  } catch (error) {
    console.error('Error fetching projection:', error)
  } finally {
    loading.value = false
  }
}

watch(() => props.year, fetchProjection, { immediate: true })

const chartData = computed(() => {
  return {
    labels: projectionData.value.map(d => d.monthName.substring(0, 3)),
    datasets: [
      {
        label: 'Aktual',
        backgroundColor: '#6366F1', // Primary / Indigo
        data: projectionData.value.map(d => d.isActual ? d.amountActual : 0),
        borderRadius: 4
      },
      {
        label: 'Proyeksi',
        backgroundColor: 'rgba(34, 211, 238, 0.5)', // Secondary / Cyan 50%
        borderColor: '#22D3EE',
        borderWidth: 1,
        borderDash: [4, 4],
        data: projectionData.value.map(d => !d.isActual ? d.amountProjected : 0),
        borderRadius: 4
      }
    ]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    x: {
      stacked: true,
      grid: {
        color: '#1E293B',
        drawBorder: false
      },
      ticks: {
        color: '#94A3B8'
      }
    },
    y: {
      stacked: true,
      grid: {
        color: '#1E293B',
        drawBorder: false
      },
      ticks: {
        color: '#94A3B8',
        callback: function(value) {
          if (value === 0) return '0';
          if (value >= 1000000) return (value / 1000000) + 'jt';
          if (value >= 1000) return (value / 1000) + 'k';
          return value;
        }
      }
    }
  },
  plugins: {
    legend: {
      labels: {
        color: '#F1F5F9'
      }
    },
    tooltip: {
      backgroundColor: '#111827',
      titleColor: '#F1F5F9',
      bodyColor: '#94A3B8',
      borderColor: '#1E293B',
      borderWidth: 1,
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
  <div class="bg-app-card rounded-2xl shadow-[0_0_16px_rgba(99,102,241,0.03)] border border-app-border overflow-hidden">
    <!-- Summary Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 md:p-6 border-b border-app-border bg-[#0A0E1A]/50">
      <div class="bg-app-card p-5 rounded-2xl shadow-sm border border-app-border relative overflow-hidden group">
        <div class="absolute inset-0 bg-gradient-to-br from-app-success/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <h3 class="text-sm font-medium text-app-muted mb-2 relative z-10">Total Aktual YTD</h3>
        <p class="text-2xl font-mono font-bold text-app-text relative z-10">{{ loading ? '...' : formatRupiah(totalYTD) }}</p>
      </div>
      <div class="bg-app-card p-5 rounded-2xl shadow-sm border border-app-border relative overflow-hidden group">
        <div class="absolute inset-0 bg-gradient-to-br from-app-secondary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <h3 class="text-sm font-medium text-app-muted mb-2 relative z-10">Proyeksi Full Year</h3>
        <p class="text-2xl font-mono font-bold text-app-secondary relative z-10">{{ loading ? '...' : formatRupiah(projectedFullYear) }}</p>
      </div>
      <div class="bg-app-card p-5 rounded-2xl shadow-sm border border-app-border relative overflow-hidden group">
        <div class="absolute inset-0 bg-gradient-to-br from-app-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <h3 class="text-sm font-medium text-app-muted mb-2 relative z-10">Rata-rata / Bulan (Aktual)</h3>
        <p class="text-2xl font-mono font-bold text-app-primary relative z-10">{{ loading ? '...' : formatRupiah(averagePerMonth) }}</p>
      </div>
    </div>

    <!-- Chart -->
    <div class="p-4 md:p-6 border-b border-app-border">
      <h3 class="text-lg font-bold text-app-text mb-6">Grafik Proyeksi Tahunan</h3>
      <div class="h-[250px] w-full">
        <Bar v-if="!loading" :data="chartData" :options="chartOptions" />
        <div v-else class="h-full w-full flex items-center justify-center">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-app-primary"></div>
        </div>
      </div>
    </div>

    <!-- Data Table -->
    <div class="overflow-x-auto print:overflow-visible">
      <table class="min-w-[600px] w-full text-left border-collapse">
        <thead class="bg-[#1E293B] text-app-muted text-xs uppercase tracking-wider">
          <tr>
            <th class="py-3 px-6 font-semibold">Bulan</th>
            <th class="py-3 px-6 font-semibold text-right">Aktual</th>
            <th class="py-3 px-6 font-semibold text-right">Proyeksi</th>
            <th class="py-3 px-6 font-semibold text-center">Status</th>
          </tr>
        </thead>
        <tbody class="text-sm">
          <tr v-if="loading">
            <td colspan="4" class="px-6 py-8 text-center text-app-muted">
              <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-app-primary mx-auto mb-2"></div>
              Memuat data...
            </td>
          </tr>
          <template v-else>
            <tr v-for="item in projectionData" :key="item.month" :class="!item.isActual ? 'bg-[#1E293B]/20' : 'bg-transparent border-b border-[#1E293B]/30'">
              <td class="px-6 py-4 font-medium text-app-text">
                {{ item.monthName }}
              </td>
              <td class="px-6 py-4 text-right font-mono font-medium text-app-text">
                {{ item.isActual ? formatRupiah(item.amountActual) : '-' }}
              </td>
              <td class="px-6 py-4 text-right font-mono text-app-muted">
                {{ !item.isActual ? formatRupiah(item.amountProjected) : '-' }}
              </td>
              <td class="px-6 py-4 text-center">
                <span v-if="item.isActual" class="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-medium bg-app-success/20 text-app-success tracking-wide">
                  AKTUAL
                </span>
                <span v-else class="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-medium bg-app-primary/20 text-app-primary tracking-wide">
                  ESTIMASI
                </span>
              </td>
            </tr>
            <tr class="bg-app-primary/10 border-t border-app-primary/20">
              <td class="px-6 py-5 font-bold text-app-text tracking-wider text-xs uppercase">Total</td>
              <td class="px-6 py-5 text-right font-mono font-bold text-app-text">{{ formatRupiah(totalYTD) }}</td>
              <td class="px-6 py-5 text-right font-mono font-bold text-app-secondary">{{ formatRupiah(projectedFullYear) }}</td>
              <td class="px-6 py-5 text-center"></td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </div>
</template>
