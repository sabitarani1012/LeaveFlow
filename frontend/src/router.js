import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: () => import('./views/Login.vue'), meta: { guest: true } },
  { path: '/signup', component: () => import('./views/Signup.vue'), meta: { guest: true } },
  { path: '/dashboard', component: () => import('./views/Dashboard.vue'), meta: { auth: true } },
  { path: '/apply', component: () => import('./views/ApplyLeave.vue'), meta: { auth: true, role: 'employee' } },
  { path: '/announcements', component: () => import('./views/Announcements.vue'), meta: { auth: true } },
  { path: '/calendar', component: () => import('./views/TeamCalendar.vue'), meta: { auth: true } },
  { path: '/profile', component: () => import('./views/Profile.vue'), meta: { auth: true } },
  { path: '/directory', component: () => import('./views/Directory.vue'), meta: { auth: true, role: 'employer' } },
  { path: '/analytics', component: () => import('./views/Analytics.vue'), meta: { auth: true, role: 'employer' } },
  { path: '/policy', component: () => import('./views/Policy.vue'), meta: { auth: true, role: 'employer' } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  if (to.meta.auth && !token) return next('/login')
  if (to.meta.guest && token) return next('/dashboard')
  if (to.meta.role && user?.role !== to.meta.role) return next('/dashboard')
  next()
})

export default router
