<template>
  <div class="min-h-screen flex flex-col" style="background: linear-gradient(135deg, #fdf0f8 0%, #f0f4ff 50%, #e8f4fd 100%);">

    <!-- TOP HEADER -->
    <header class="bg-white shadow-sm border-b border-pink-100 sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <router-link to="/dashboard" class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg flex items-center justify-center" style="background: linear-gradient(135deg, #e879a0, #818cf8);">
            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
          </div>
          <div>
            <span class="font-bold text-gray-900 text-lg leading-none">LeaveFlow</span>
            <span class="block text-xs text-pink-400 leading-none font-medium">HR Leave Management</span>
          </div>
        </router-link>

        <!-- Nav links -->
        <nav v-if="user" class="hidden md:flex items-center gap-1">
          <router-link v-for="link in navLinks" :key="link.to" :to="link.to"
            class="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all"
            :class="$route.path === link.to ? 'text-pink-600 bg-pink-50' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'"
          >
            <span>{{ link.icon }}</span> {{ link.label }}
          </router-link>
        </nav>

        <!-- Right: notifications + user -->
        <div class="flex items-center gap-3">
          <template v-if="user">
            <!-- Notification bell -->
            <div class="relative">
              <button @click="toggleNotifs" class="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                </svg>
                <span v-if="unreadCount > 0" class="absolute top-1 right-1 w-4 h-4 rounded-full text-white text-xs flex items-center justify-center font-bold" style="background: #e879a0; font-size: 10px;">{{ unreadCount > 9 ? '9+' : unreadCount }}</span>
              </button>

              <!-- Notification dropdown -->
              <div v-if="showNotifs" class="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                <div class="flex items-center justify-between px-4 py-3 border-b border-gray-50">
                  <h4 class="text-sm font-semibold text-gray-800">Notifications</h4>
                  <button @click="markAllRead" class="text-xs font-medium" style="color: #e879a0;">Mark all read</button>
                </div>
                <div class="max-h-72 overflow-y-auto">
                  <div v-if="notifications.length === 0" class="p-6 text-center text-gray-400 text-sm">No notifications yet</div>
                  <div v-for="n in notifications" :key="n._id"
                    :class="n.read ? 'bg-white' : 'bg-pink-50'"
                    class="px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer"
                    @click="markRead(n)"
                  >
                    <div class="flex items-start gap-2">
                      <span class="text-base mt-0.5">{{ notifIcon(n.type) }}</span>
                      <div class="flex-1 min-w-0">
                        <p class="text-xs text-gray-700 leading-snug">{{ n.message }}</p>
                        <p class="text-xs text-gray-400 mt-1">{{ timeAgo(n.createdAt) }}</p>
                      </div>
                      <div v-if="!n.read" class="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style="background: #e879a0;"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2 pl-3 border-l border-gray-100">
              <router-link to="/profile">
                <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold cursor-pointer hover:opacity-80 transition-opacity" style="background: linear-gradient(135deg, #e879a0, #818cf8);">
                  {{ user.name.charAt(0).toUpperCase() }}
                </div>
              </router-link>
              <div class="hidden sm:block">
                <p class="text-sm font-medium text-gray-800 leading-none">{{ user.name }}</p>
                <p class="text-xs text-gray-400 capitalize mt-0.5">{{ user.role }}</p>
              </div>
            </div>

            <button @click="logout" class="text-xs text-gray-400 hover:text-red-500 transition-colors ml-1 flex items-center gap-1">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
              </svg>
              Logout
            </button>
          </template>
          <template v-else>
            <router-link to="/login" class="text-sm text-gray-500 hover:text-gray-800">Sign in</router-link>
            <router-link to="/signup" class="text-sm font-medium px-4 py-2 rounded-lg text-white" style="background: linear-gradient(135deg, #e879a0, #818cf8);">Get Started</router-link>
          </template>
        </div>
      </div>
    </header>

    <!-- Click outside to close notifications -->
    <div v-if="showNotifs" @click="showNotifs = false" class="fixed inset-0 z-30"></div>

    <main class="flex-1">
      <router-view />
    </main>

    <!-- FOOTER -->
    <footer class="bg-white border-t border-pink-100 mt-auto">
      <div class="max-w-7xl mx-auto px-6 py-8">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
          <div>
            <div class="flex items-center gap-2 mb-3">
              <div class="w-6 h-6 rounded flex items-center justify-center" style="background: linear-gradient(135deg, #e879a0, #818cf8);">
                <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
              </div>
              <span class="font-bold text-gray-800">LeaveFlow</span>
            </div>
            <p class="text-xs text-gray-400 leading-relaxed">Streamlining leave management for modern IT teams. Apply, track, and approve — all in one place.</p>
          </div>
          <div>
            <p class="text-xs font-semibold text-gray-600 mb-3 uppercase tracking-wider">Features</p>
            <ul class="space-y-1.5 text-xs text-gray-400">
              <li>📋 Leave Application & Tracking</li>
              <li>✅ Employer Approval Workflow</li>
              <li>📢 Company Announcements</li>
              <li>📊 Analytics & Insights</li>
            </ul>
          </div>
          <div>
            <p class="text-xs font-semibold text-gray-600 mb-3 uppercase tracking-wider">Leave Types</p>
            <ul class="space-y-1.5 text-xs text-gray-400">
              <li>🤒 Sick Leave · 🌴 Casual Leave</li>
              <li>📅 Annual Leave · 👶 Maternity</li>
              <li>👨‍👦 Paternity · 📝 Other</li>
            </ul>
          </div>
        </div>
        <div class="border-t border-gray-100 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p class="text-xs text-gray-400">© 2026 LeaveFlow · HR Leave Management System</p>
          <p class="text-xs text-gray-300">Built with Vue.js · Node.js · MongoDB</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from './api'

const router = useRouter()
const route = useRoute()
const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))
const notifications = ref([])
const showNotifs = ref(false)

const unreadCount = computed(() => notifications.value.filter(n => !n.read).length)

const allNavLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠', roles: ['employee', 'employer'] },
  { to: '/apply', label: 'Apply Leave', icon: '📝', roles: ['employee'] },
  { to: '/calendar', label: 'Calendar', icon: '📅', roles: ['employee', 'employer'] },
  { to: '/announcements', label: 'Announcements', icon: '📢', roles: ['employee', 'employer'] },
  { to: '/directory', label: 'Directory', icon: '👥', roles: ['employer'] },
  { to: '/analytics', label: 'Analytics', icon: '📊', roles: ['employer'] },
  { to: '/policy', label: 'Policy', icon: '⚙️', roles: ['employer'] },
]

const navLinks = computed(() => {
  if (!user.value) return []
  return allNavLinks.filter(l => l.roles.includes(user.value.role))
})

watch(route, () => {
  user.value = JSON.parse(localStorage.getItem('user') || 'null')
  if (user.value) fetchNotifications()
})

async function fetchNotifications() {
  try {
    const { data } = await api.get('/api/notifications')
    notifications.value = data
  } catch {}
}

function toggleNotifs() {
  showNotifs.value = !showNotifs.value
}

async function markAllRead() {
  try {
    await api.patch('/api/notifications/read-all')
    notifications.value.forEach(n => n.read = true)
  } catch {}
}

async function markRead(n) {
  if (!n.read) {
    try { await api.patch(`/api/notifications/${n._id}/read`) } catch {}
    n.read = true
  }
}

function notifIcon(type) {
  const map = { leave_approved: '✅', leave_rejected: '❌', leave_applied: '📋', announcement: '📢' }
  return map[type] || '🔔'
}

function timeAgo(date) {
  const diff = Date.now() - new Date(date)
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  user.value = null
  router.push('/login')
}

onMounted(() => { if (user.value) fetchNotifications() })
</script>
