import { defineStore } from 'pinia'
import { supabase } from '@/lib/supabase'

export const useRecurringStore = defineStore('recurring', {
    state: () => ({
        items: [],
        loading: false
    }),

    actions: {
        async fetchItems() {
            this.loading = true
            try {
                const { data, error } = await supabase
                    .from('recurring_items')
                    .select('*')
                    .order('created_at', { ascending: false })

                if (error) throw error
                this.items = data
                return { success: true }
            } catch (error) {
                console.error('Error fetching recurring items:', error)
                return { success: false, error: error.message }
            } finally {
                this.loading = false
            }
        },

        async addItem(payload) {
            this.loading = true
            try {
                const { data: { user }, error: userError } = await supabase.auth.getUser()
                if (userError) throw userError
                if (!user) throw new Error('User not authenticated')

                const { data, error } = await supabase
                    .from('recurring_items')
                    .insert([
                        { ...payload, user_id: user.id }
                    ])
                    .select()
                    .single()

                if (error) throw error

                this.items.unshift(data)
                return { success: true, data }
            } catch (error) {
                console.error('Error adding recurring item:', error)
                return { success: false, error: error.message }
            } finally {
                this.loading = false
            }
        },

        async updateItem(id, payload) {
            this.loading = true
            try {
                const { data, error } = await supabase
                    .from('recurring_items')
                    .update(payload)
                    .eq('id', id)
                    .select()
                    .single()

                if (error) throw error

                const index = this.items.findIndex(item => item.id === id)
                if (index !== -1) {
                    this.items[index] = data
                }
                return { success: true, data }
            } catch (error) {
                console.error('Error updating recurring item:', error)
                return { success: false, error: error.message }
            } finally {
                this.loading = false
            }
        },

        async deleteItem(id) {
            this.loading = true
            try {
                const { error } = await supabase
                    .from('recurring_items')
                    .delete()
                    .eq('id', id)

                if (error) throw error

                this.items = this.items.filter(item => item.id !== id)
                return { success: true }
            } catch (error) {
                console.error('Error deleting recurring item:', error)
                return { success: false, error: error.message }
            } finally {
                this.loading = false
            }
        }
    }
})
