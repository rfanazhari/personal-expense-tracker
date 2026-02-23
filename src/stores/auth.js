import { defineStore } from 'pinia'
import { supabase } from '@/lib/supabase'

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null,
        session: null,
        loading: true
    }),

    getters: {
        isAuthenticated: (state) => !!state.session
    },

    actions: {
        async login(email, password) {
            try {
                const { data, error } = await supabase.auth.signInWithPassword({
                    email,
                    password
                })
                if (error) throw error
                return { data, error: null }
            } catch (error) {
                return { data: null, error }
            }
        },

        async register(email, password) {
            try {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password
                })
                if (error) throw error
                return { data, error: null }
            } catch (error) {
                return { data: null, error }
            }
        },

        async logout() {
            try {
                const { error } = await supabase.auth.signOut()
                if (error) throw error
                this.user = null
                this.session = null
            } catch (error) {
                console.error('Error logging out:', error)
            }
        },

        async initAuth() {
            this.loading = true

            // Get initial session
            try {
                const { data: { session }, error } = await supabase.auth.getSession()
                if (error) throw error

                this.session = session
                this.user = session?.user ?? null
            } catch (error) {
                console.error('Error getting auth session:', error)
            } finally {
                this.loading = false
            }

            // Listen for auth state changes
            supabase.auth.onAuthStateChange((event, session) => {
                this.session = session
                this.user = session?.user ?? null
            })
        }
    }
})
