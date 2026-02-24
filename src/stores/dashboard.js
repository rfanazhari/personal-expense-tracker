import { defineStore } from 'pinia'
import { supabase } from '@/lib/supabase'

export const useDashboardStore = defineStore('dashboard', {
    state: () => {
        const now = new Date()
        return {
            totalDebit: 0,
            totalKredit: 0,
            saldo: 0,
            totalItemsThisMonth: 0,
            totalActiveRecurring: 0,
            recentTransactions: [],
            selectedMonth: now.getMonth() + 1,
            selectedYear: now.getFullYear(),
            loading: false
        }
    },
    actions: {
        async fetchDashboardData(month = this.selectedMonth, year = this.selectedYear) {
            this.loading = true
            this.selectedMonth = month
            this.selectedYear = year

            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) return

                const [expensesRes, recurringRes, recentRes] = await Promise.all([
                    supabase
                        .from('expenses')
                        .select('amount, type')
                        .eq('month', month)
                        .eq('year', year),

                    supabase
                        .from('recurring_items')
                        .select('id', { count: 'exact', head: true }),

                    supabase
                        .from('expenses')
                        .select('id, name, category, type, status, amount, date')
                        .eq('month', month)
                        .eq('year', year)
                        .order('date', { ascending: false })
                        .order('created_at', { ascending: false })
                        .limit(5)
                ])

                if (expensesRes.error) throw expensesRes.error
                if (recurringRes.error) throw recurringRes.error
                if (recentRes.error) throw recentRes.error

                const expenses = expensesRes.data || []
                this.totalDebit = expenses.filter(e => e.type === 'debit').reduce((sum, item) => sum + Number(item.amount), 0)
                this.totalKredit = expenses.filter(e => e.type === 'kredit').reduce((sum, item) => sum + Number(item.amount), 0)
                this.saldo = this.totalKredit - this.totalDebit
                this.totalItemsThisMonth = expenses.length

                this.totalActiveRecurring = recurringRes.count || 0

                this.recentTransactions = recentRes.data || []
            } catch (error) {
                console.error('Error fetching dashboard data:', error)
            } finally {
                this.loading = false
            }
        },
        async setMonth(month, year) {
            this.selectedMonth = month
            this.selectedYear = year
            await this.fetchDashboardData(month, year)
        }
    }
})
