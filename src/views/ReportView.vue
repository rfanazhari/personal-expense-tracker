<script setup>
import { ref } from 'vue'
import MonthlyRecap from '@/components/MonthlyRecap.vue'
import YearlyProjection from '@/components/YearlyProjection.vue'
import { useFormatting } from '@/composables/useFormatting'

const { getMonthName } = useFormatting()

const currentYear = new Date().getFullYear()
const currentMonth = new Date().getMonth() + 1

const selectedMonth = ref(currentMonth)
const selectedYear = ref(currentYear)
const activeTab = ref('monthly') // 'monthly' | 'yearly'

const years = Array.from({ length: 5 }, (_, i) => currentYear - i)
const months = Array.from({ length: 12 }, (_, i) => i + 1)

const printReport = () => {
  window.print()
}
</script>

<template>
  <div class="p-4 space-y-6 pb-24 relative min-h-screen">
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0 no-print">
      <div>
        <h1 class="text-2xl font-bold text-app-text">Laporan</h1>
      </div>
      
      <div class="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
        <div class="flex gap-2">
          <select 
            v-if="activeTab === 'monthly'"
            v-model="selectedMonth"
            class="flex-1 sm:w-auto h-12 px-4 bg-[#1E293B] border border-[#334155] rounded-xl focus:border-app-primary focus:shadow-[0_0_12px_rgba(99,102,241,0.3)] outline-none text-app-text appearance-none"
          >
            <option v-for="m in months" :key="m" :value="m">{{ getMonthName(m) }}</option>
          </select>
          
          <select 
            v-model="selectedYear"
            class="w-28 sm:w-auto h-12 px-4 bg-[#1E293B] border border-[#334155] rounded-xl focus:border-app-primary focus:shadow-[0_0_12px_rgba(99,102,241,0.3)] outline-none text-app-text appearance-none text-center"
          >
            <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
          </select>
        </div>

        <button 
          @click="printReport"
          class="h-12 px-6 flex items-center justify-center bg-transparent border border-[#334155] text-app-text rounded-xl font-medium hover:bg-[#1E293B] active:scale-95 transition-all outline-none"
        >
          <span class="mr-2 opacity-80">🖨️</span> Print
        </button>
      </div>
    </div>

    <!-- Pill Tabs -->
    <div class="no-print bg-[#1E293B] p-1 rounded-xl flex">
      <button
        @click="activeTab = 'monthly'"
        :class="[
          activeTab === 'monthly'
            ? 'bg-app-primary text-white shadow-[0_0_16px_rgba(99,102,241,0.4)]'
            : 'text-app-muted hover:text-white',
          'flex-1 py-2.5 rounded-lg text-sm font-medium transition-all'
        ]"
      >
        Rekap Bulanan
      </button>
      <button
        @click="activeTab = 'yearly'"
        :class="[
          activeTab === 'yearly'
            ? 'bg-app-primary text-white shadow-[0_0_16px_rgba(99,102,241,0.4)]'
            : 'text-app-muted hover:text-white',
          'flex-1 py-2.5 rounded-lg text-sm font-medium transition-all'
        ]"
      >
        Proyeksi Tahunan
      </button>
    </div>

    <!-- The Content Components -->
    <div v-if="activeTab === 'monthly'">
      <MonthlyRecap 
        :month="selectedMonth" 
        :year="selectedYear" 
      />
    </div>
    
    <div v-else-if="activeTab === 'yearly'">
      <YearlyProjection
        :year="selectedYear"
      />
    </div>
  </div>
</template>

<style>
@media print {
  .no-print { 
    display: none !important; 
  }
  body { 
    font-size: 12px; 
    background-color: white;
    color: black !important;
  }
  table { 
    width: 100% !important; 
  }
  @page {
    margin: 1cm;
  }
  th {
    background-color: #f3f4f6 !important;
    color: #111827 !important;
  }
  td {
    color: #111827 !important;
    border-color: #e5e7eb !important;
  }
}
</style>
