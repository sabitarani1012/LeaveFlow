<template>
  <div class="max-w-6xl mx-auto px-4 py-10">

    <!-- Welcome banner -->
    <div class="rounded-2xl p-6 mb-8 flex items-center justify-between overflow-hidden relative" style="background: linear-gradient(135deg, #e879a0 0%, #818cf8 100%);">
      <div class="relative z-10">
        <h2 class="text-xl font-bold text-white">Welcome back, {{ user.name }}! 👋</h2>
        <p class="text-pink-100 text-sm mt-1">
          {{ user.role === 'employer' ? 'You have ' + countByStatus('pending') + ' leave request(s) pending review.' : 'Track and manage your leave requests below.' }}
        </p>
        <router-link v-if="user.role === 'employee'" to="/apply" class="mt-3 inline-flex items-center gap-2 bg-white text-pink-600 text-xs font-semibold px-4 py-2 rounded-lg hover:bg-pink-50 transition-colors">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          Apply for Leave
        </router-link>
      </div>
      <div class="text-7xl opacity-20 absolute right-6 top-1/2 -translate-y-1/2 select-none">📋</div>
    </div>

    <!-- Stats row -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <div class="card p-5 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-xl">📋</div>
        <div><p class="text-xs text-gray-400">Total</p><p class="text-2xl font-bold text-gray-900">{{ leaves.length }}</p></div>
      </div>
      <div class="card p-5 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-xl">⏳</div>
        <div><p class="text-xs text-gray-400">Pending</p><p class="text-2xl font-bold text-amber-600">{{ countByStatus('pending') }}</p></div>
      </div>
      <div class="card p-5 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-xl">✅</div>
        <div><p class="text-xs text-gray-400">Approved</p><p class="text-2xl font-bold text-emerald-600">{{ countByStatus('approved') }}</p></div>
      </div>
      <div class="card p-5 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-xl">❌</div>
        <div><p class="text-xs text-gray-400">Rejected</p><p class="text-2xl font-bold text-rose-500">{{ countByStatus('rejected') }}</p></div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Leave requests (main column) -->
      <div class="lg:col-span-2">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-semibold text-gray-800">
            {{ user.role === 'employer' ? 'All Leave Requests' : 'My Leave Requests' }}
          </h3>
        </div>

        <div v-if="loading" class="card p-12 text-center">
          <div class="w-8 h-8 border-2 border-pink-200 border-t-pink-500 rounded-full animate-spin mx-auto mb-3"></div>
        </div>

        <div v-else-if="leaves.length === 0" class="card p-12 text-center">
          <div class="text-4xl mb-3">📭</div>
          <p class="text-gray-500 font-medium text-sm">No leave requests yet</p>
          <router-link v-if="user.role === 'employee'" to="/apply" class="btn-primary mt-4 inline-flex text-sm">Apply for Leave</router-link>
        </div>

        <div v-else class="space-y-3">
          <div v-for="leave in leaves" :key="leave._id" class="card p-5 hover:shadow-md transition-shadow">
            <div class="flex items-start gap-4">
              <div class="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0" style="background: linear-gradient(135deg, #e879a0, #818cf8);">
                {{ (leave.employee?.name || 'U').charAt(0).toUpperCase() }}
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex flex-wrap items-center gap-2 mb-1">
                  <p class="font-semibold text-gray-800 text-sm">{{ leave.employee?.name }}</p>
                  <span v-if="user.role === 'employer'" class="text-xs text-gray-400 hidden sm:block">{{ leave.employee?.email }}</span>
                  <span :class="`badge-${leave.status}`">{{ leave.status }}</span>
                </div>
                <div class="flex flex-wrap items-center gap-x-3 text-xs text-gray-500">
                  <span>{{ leaveIcon(leave.leaveType) }} <span class="capitalize font-medium text-gray-700">{{ leave.leaveType }}</span></span>
                  <span class="text-gray-300">·</span>
                  <span>{{ formatDate(leave.startDate) }} → {{ formatDate(leave.endDate) }}</span>
                  <span class="text-gray-300">·</span>
                  <span class="text-indigo-500 font-medium">{{ dayCount(leave.startDate, leave.endDate) }}d</span>
                </div>
                <p class="text-xs text-gray-400 mt-1 truncate max-w-sm">
                  <span class="font-medium text-gray-500">Reason:</span> {{ leave.reason }}
                </p>
                <div v-if="leave.reviewNote" class="mt-1.5 flex items-center gap-1 text-xs text-indigo-600">
                  💬 <span class="font-medium">Remark:</span> {{ leave.reviewNote }}
                </div>
              </div>
              <!-- Employer actions -->
              <div v-if="user.role === 'employer'" class="flex-shrink-0">
                <div v-if="leave.status === 'pending'" class="flex flex-col gap-1.5">
                  <button @click="openReview(leave, 'approved')" class="btn-success text-xs px-3 py-1.5">✓ Approve</button>
                  <button @click="openReview(leave, 'rejected')" class="btn-danger text-xs px-3 py-1.5">✗ Reject</button>
                </div>
                <span v-else class="text-xs text-gray-400">Reviewed</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right sidebar -->
      <div class="space-y-5">

        <!-- Leave balance (employee) -->
        <div v-if="user.role === 'employee' && balance" class="card p-5">
          <div class="flex items-center justify-between mb-4">
            <h4 class="text-sm font-semibold text-gray-700">📊 Leave Balance</h4>
            <router-link to="/profile" class="text-xs" style="color: #e879a0;">View all</router-link>
          </div>
          <div class="space-y-2.5">
            <div v-for="t in quickBalanceTypes" :key="t.key">
              <div class="flex justify-between text-xs mb-1">
                <span class="text-gray-600">{{ t.icon }} {{ t.label }}</span>
                <span class="font-semibold text-gray-700">{{ (balance[t.key]?.total || 0) - (balance[t.key]?.used || 0) }} left</span>
              </div>
              <div class="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div class="h-full rounded-full" :style="`width: ${Math.max(0, 100 - ((balance[t.key]?.used || 0) / (balance[t.key]?.total || 1)) * 100)}%; background: ${t.color}`"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Latest announcements -->
        <div class="card p-5">
          <div class="flex items-center justify-between mb-4">
            <h4 class="text-sm font-semibold text-gray-700">📢 Announcements</h4>
            <router-link to="/announcements" class="text-xs" style="color: #e879a0;">View all</router-link>
          </div>
          <div v-if="announcements.length === 0" class="text-xs text-gray-400 text-center py-4">No announcements</div>
          <div v-else class="space-y-3">
            <div v-for="a in announcements.slice(0,3)" :key="a._id"
              class="p-3 rounded-xl border-l-3 border-l-2 text-xs"
              :style="`border-left-color: ${priColor(a.priority)}; background: ${priBg(a.priority)}`"
            >
              <p class="font-semibold text-gray-800 mb-0.5">{{ a.title }}</p>
              <p class="text-gray-500 line-clamp-2">{{ a.body }}</p>
              <p class="text-gray-400 mt-1.5">{{ timeAgo(a.createdAt) }}</p>
            </div>
          </div>
        </div>

        <!-- Quick links -->
        <div class="card p-5">
          <h4 class="text-sm font-semibold text-gray-700 mb-3">🔗 Quick Links</h4>
          <div class="space-y-1.5">
            <router-link v-for="link in quickLinks" :key="link.to" :to="link.to"
              class="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-pink-50 transition-colors text-sm text-gray-600 hover:text-pink-600 group">
              <span class="text-base">{{ link.icon }}</span>
              <span class="font-medium">{{ link.label }}</span>
              <svg class="w-3.5 h-3.5 ml-auto text-gray-300 group-hover:text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </router-link>
          </div>
        </div>

      </div>
    </div>

    <!-- Review Modal -->
    <div v-if="modal.show" class="fixed inset-0 z-50 flex items-center justify-center px-4" style="background: rgba(0,0,0,0.45);">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-7">
        <h3 class="text-lg font-bold text-gray-900 mb-1">{{ modal.action === 'approved' ? '✅ Approve Leave' : '❌ Reject Leave' }}</h3>
        <p class="text-sm text-gray-400 mb-5">For <strong class="text-gray-700">{{ modal.leave?.employee?.name }}</strong> · {{ modal.leave?.leaveType }} leave</p>
        <label class="block text-xs font-semibold text-gray-600 mb-1.5">Remark <span class="font-normal text-gray-400">(optional)</span></label>
        <textarea v-model="modal.note" class="input resize-none mb-5" rows="3"
          :placeholder="modal.action === 'approved' ? 'e.g. Approved. Enjoy your time off!' : 'e.g. Insufficient balance. Please reapply.'"
        ></textarea>
        <div class="flex gap-3">
          <button @click="confirmReview" :disabled="modal.loading"
            :class="modal.action === 'approved' ? 'btn-success' : 'btn-danger'" class="flex-1 py-2.5">
            {{ modal.loading ? 'Saving...' : (modal.action === 'approved' ? 'Confirm Approval' : 'Confirm Rejection') }}
          </button>
          <button @click="modal.show = false" class="btn-ghost px-5">Cancel</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, reactive, computed } from 'vue'
import api from '../api'

const user = ref(JSON.parse(localStorage.getItem('user') || '{}'))
const leaves = ref([])
const loading = ref(true)
const announcements = ref([])
const balance = ref(null)
const modal = reactive({ show: false, leave: null, action: '', note: '', loading: false })

const quickBalanceTypes = [
  { key: 'sick', label: 'Sick', icon: '🤒', color: '#f87171' },
  { key: 'casual', label: 'Casual', icon: '🌴', color: '#34d399' },
  { key: 'annual', label: 'Annual', icon: '📅', color: '#60a5fa' },
]

const quickLinks = computed(() => {
  const base = [
    { to: '/calendar', icon: '📅', label: 'Team Calendar' },
    { to: '/announcements', icon: '📢', label: 'Announcements' },
    { to: '/profile', icon: '👤', label: 'My Profile' },
  ]
  if (user.value.role === 'employer') {
    base.push({ to: '/directory', icon: '👥', label: 'Employee Directory' })
    base.push({ to: '/analytics', icon: '📊', label: 'Analytics' })
    base.push({ to: '/policy', icon: '⚙️', label: 'Leave Policy' })
  }
  return base
})

const priorities = [
  { value: 'normal', color: '#16a34a', bg: '#f0fdf4' },
  { value: 'important', color: '#d97706', bg: '#fffbeb' },
  { value: 'urgent', color: '#e11d48', bg: '#fff1f2' },
]
function priColor(p) { return priorities.find(x => x.value === p)?.color || '#9ca3af' }
function priBg(p) { return priorities.find(x => x.value === p)?.bg || '#f9fafb' }

async function fetchAll() {
  loading.value = true
  try {
    const [leavesRes, annRes] = await Promise.all([
      api.get('/api/leaves'),
      api.get('/api/announcements'),
    ])
    leaves.value = leavesRes.data
    announcements.value = annRes.data
    if (user.value.role === 'employee') {
      const balRes = await api.get('/api/balance/me')
      balance.value = balRes.data
    }
  } catch (err) { console.error(err) }
  finally { loading.value = false }
}

function openReview(leave, action) { modal.leave = leave; modal.action = action; modal.note = ''; modal.show = true }

async function confirmReview() {
  modal.loading = true
  try {
    const { data } = await api.patch(`/api/leaves/${modal.leave._id}/review`, { status: modal.action, reviewNote: modal.note })
    const idx = leaves.value.findIndex(l => l._id === modal.leave._id)
    if (idx !== -1) leaves.value[idx] = data
    modal.show = false
  } catch (err) { alert(err.response?.data?.message || 'Failed') }
  finally { modal.loading = false }
}

function leaveIcon(t) {
  const map = { sick: '🤒', casual: '🌴', annual: '📅', maternity: '👶', paternity: '👨‍👦', other: '📝' }
  return map[t] || '📋'
}
function formatDate(d) { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) }
function dayCount(s, e) { return Math.ceil((new Date(e) - new Date(s)) / (1000*60*60*24)) + 1 }
function countByStatus(s) { return leaves.value.filter(l => l.status === s).length }
function timeAgo(date) {
  const diff = Date.now() - new Date(date)
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

onMounted(fetchAll)
</script>