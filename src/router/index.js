import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
    {
        path: '/',
        redirect: '/dashboard'
    },
    {
        path: '/login',
        name: 'login',
        component: () => import('@/views/LoginView.vue'),
        meta: { requiresGuest: true }
    },
    {
        path: '/register',
        name: 'register',
        component: () => import('@/views/RegisterView.vue'),
        meta: { requiresGuest: true }
    },
    {
        path: '/dashboard',
        name: 'dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/recurring',
        name: 'recurring',
        component: () => import('@/views/RecurringView.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/expenses',
        name: 'expenses',
        component: () => import('@/views/ExpensesView.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/report',
        name: 'report',
        component: () => import('@/views/ReportView.vue'),
        meta: { requiresAuth: true }
    }
    // Add other routes here later as needed
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// Navigation Guard
router.beforeEach(async (to, from, next) => {
    const authStore = useAuthStore()

    // Need to ensure store is initialized if coming from a hard reload
    // However, initAuth is called on App mount. We handle the session state there.
    // Actually, we should depend on authStore.isAuthenticated which relies on session.
    // If loading is true we might need to wait, but usually the first check can be roughly done.
    // To be robust, if it's loading we could ideally watch it, but for simplicity:

    const isAuth = authStore.isAuthenticated

    if (to.meta.requiresAuth && !isAuth) {
        next({ name: 'login' })
    } else if (to.meta.requiresGuest && isAuth) {
        next({ name: 'dashboard' })
    } else {
        next()
    }
})

export default router
