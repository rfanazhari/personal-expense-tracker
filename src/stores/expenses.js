import { defineStore } from 'pinia'
import { supabase } from '@/lib/supabase'

export const useExpensesStore = defineStore('expenses', {
    state: () => {
        const now = new Date();
        return {
            items: [],
            loading: false,
            selectedMonth: now.getMonth() + 1, // 1-12
            selectedYear: now.getFullYear()
        }
    },
    actions: {
        async fetchExpenses(month = this.selectedMonth, year = this.selectedYear) {
            this.loading = true
            this.selectedMonth = month
            this.selectedYear = year
            try {
                const { data, error } = await supabase
                    .from('expenses')
                    .select('id, name, category, type, status, amount, date, month, year, description, is_from_recurring, recurring_id, created_at')
                    .eq('month', month)
                    .eq('year', year)
                    .order('date', { ascending: true })

                if (error) throw error
                this.items = data || []
                return { success: true }
            } catch (error) {
                console.error('Error fetching expenses:', error)
                return { success: false, error: error.message }
            } finally {
                this.loading = false
            }
        },

        async addExpense(payload) {
            this.loading = true
            try {
                const { data: { user }, error: userError } = await supabase.auth.getUser()
                if (userError) throw userError

                const { data, error } = await supabase
                    .from('expenses')
                    .insert([{ ...payload, user_id: user.id }])
                    .select()
                    .single()

                if (error) throw error

                // Only add to items if it matches the currently selected month and year
                if (data.month === this.selectedMonth && data.year === this.selectedYear) {
                    this.items.push(data)
                    // Re-sort by date
                    this.items.sort((a, b) => new Date(a.date) - new Date(b.date))
                }

                return { success: true, data }
            } catch (error) {
                console.error('Error adding expense:', error)
                return { success: false, error: error.message }
            } finally {
                this.loading = false
            }
        },

        async updateExpense(id, payload) {
            this.loading = true
            try {
                const { data, error } = await supabase
                    .from('expenses')
                    .update(payload)
                    .eq('id', id)
                    .select()
                    .single()

                if (error) throw error

                const index = this.items.findIndex(item => item.id === id)
                if (index !== -1) {
                    // Check if it still belongs to current month/year
                    if (data.month === this.selectedMonth && data.year === this.selectedYear) {
                        this.items[index] = data
                        this.items.sort((a, b) => new Date(a.date) - new Date(b.date))
                    } else {
                        // Removed from current view
                        this.items.splice(index, 1)
                    }
                } else if (data.month === this.selectedMonth && data.year === this.selectedYear) {
                    // Added to current view
                    this.items.push(data)
                    this.items.sort((a, b) => new Date(a.date) - new Date(b.date))
                }

                return { success: true, data }
            } catch (error) {
                console.error('Error updating expense:', error)
                return { success: false, error: error.message }
            } finally {
                this.loading = false
            }
        },

        async deleteExpense(id) {
            this.loading = true
            try {
                const { error } = await supabase
                    .from('expenses')
                    .delete()
                    .eq('id', id)

                if (error) throw error

                this.items = this.items.filter(item => item.id !== id)
                return { success: true }
            } catch (error) {
                console.error('Error deleting expense:', error)
                return { success: false, error: error.message }
            } finally {
                this.loading = false
            }
        },

        async generateFromRecurring(month, year) {
            this.loading = true
            try {
                const { data: { user }, error: userError } = await supabase.auth.getUser()
                if (userError) throw userError

                // 1. Fetch recurring items for user
                const { data: recurringItems, error: recurringError } = await supabase
                    .from('recurring_items')
                    .select('id, name, category, type, default_status, estimated_amount, description')

                if (recurringError) throw recurringError

                // 2. Fetch existing expenses for this month/year that are from recurring
                const { data: existingExpenses, error: expensesError } = await supabase
                    .from('expenses')
                    .select('recurring_id')
                    .eq('month', month)
                    .eq('year', year)
                    .eq('is_from_recurring', true)
                    .not('recurring_id', 'is', null)

                if (expensesError) throw expensesError

                // 3. Filter items that haven't been generated yet
                const existingIds = existingExpenses.map(e => e.recurring_id)
                const toInsert = recurringItems.filter(r => !existingIds.includes(r.id))

                if (toInsert.length === 0) {
                    return { inserted: 0 }
                }

                // 5. Build array payload
                const dateStr = `${year}-${String(month).padStart(2, '0')}-01`
                const payloads = toInsert.map(r => ({
                    user_id: user.id,
                    date: dateStr,
                    month: month,
                    year: year,
                    name: r.name,
                    category: r.category,
                    amount: r.estimated_amount,
                    description: r.description ?? null,
                    is_from_recurring: true,
                    recurring_id: r.id,
                    type: r.type,
                    status: r.default_status ?? 'paid'
                }))

                // 6. Insert
                const { data: inserted, error: insertError } = await supabase
                    .from('expenses')
                    .insert(payloads)
                    .select()

                if (insertError) throw insertError

                // Keep component state in sync
                if (month === this.selectedMonth && year === this.selectedYear && inserted) {
                    this.items = [...this.items, ...inserted]
                    this.items.sort((a, b) => new Date(a.date) - new Date(b.date))
                }

                return { inserted: toInsert.length }

            } catch (error) {
                console.error('Error generating from recurring:', error)
                throw error
            } finally {
                this.loading = false
            }
        }
    },
    getters: {
        totalDebit: (state) => {
            return state.items.filter(i => i.type === 'debit').reduce((sum, item) => sum + Number(item.amount), 0)
        },
        totalKredit: (state) => {
            return state.items.filter(i => i.type === 'kredit').reduce((sum, item) => sum + Number(item.amount), 0)
        },
        saldo(state) {
            return this.totalKredit - this.totalDebit
        },
        getTotal: (state) => {
            return state.items.reduce((sum, item) => sum + Number(item.amount), 0)
        }
    }
})
