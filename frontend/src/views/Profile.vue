<template>
  <div class="max-w-3xl mx-auto px-4 py-10">
    <div class="mb-8 flex items-center gap-4">
      <div class="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm" style="background: linear-gradient(135deg, #fce7f3, #ede9fe);">
        <span class="text-2xl">👤</span>
      </div>
      <div>
        <h2 class="text-xl font-bold text-gray-900">My Profile</h2>
        <p class="text-sm text-gray-400">Your account details and leave summary</p>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <!-- Profile card -->
      <div class="md:col-span-1">
        <div class="card p-6 text-center">
          <div class="w-20 h-20 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4" style="background: linear-gradient(135deg, #e879a0, #818cf8);">
            {{ user.name.charAt(0).toUpperCase() }}
          </div>
          <h3 class="font-bold text-gray-900 text-lg">{{ user.name }}</h3>
          <p class="text-sm text-gray-400 mt-0.5">{{ user.email }}</p>
          <span class="mt-3 inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize" style="background: linear-gradient(135deg, #fce7f3, #ede9fe); color: #e879a0;">
            {{ user.role }}
          </span>
        </div>

        <!-- Quick stats -->
        <div class="card p-5 mt-4">
          <h4 class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Leave Summary</h4>
          <div class="space-y-2">
            <div class="flex justify-between text-sm">
              <span class="text-gray-500">Total Applied</span>
              <span class="font-semibold text-gray-800">{{ myLeaves.length }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-gray-500">⏳ Pending</span>
              <span class="font-semibold text-amber-600">{{ countStatus('pending') }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-gray-500">✅ Approved</span>
              <span class="font-semibold text-emerald-600">{{ countStatus('approved') }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-gray-500">❌ Rejected</span>
              <span class="font-semibold text-rose-500">{{ countStatus('rejected') }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Leave balance + history -->
      <div class="md:col-span-2 space-y-5">

        <!-- Leave Balance (employee only) -->
        <div v-if="user.role === 'employee'" class="card p-6">
          <h4 class="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <span>📊</span> Leave Balance
          </h4>
          <div v-if="!balance" class="text-sm text-gray-400">Loading balance...</div>
          <div v-else class="space-y-3">
            <div v-for="t in balanceTypes" :key="t.key">
              <div class="flex justify-between text-xs mb-1">
                <span class="font-medium text-gray-600">{{ t.icon }} {{ t.label }}</span>
                <span class="text-gray-500">{{ balance[t.key]?.used || 0 }} / {{ balance[t.key]?.total || 0 }} days used</span>
              </div>
              <div class="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div class="h-full rounded-full transition-all"
                  :style="`width: ${Math.min(100, ((balance[t.key]?.used || 0) / (balance[t.key]?.total || 1)) * 100)}%; background: ${t.color}`">
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent leave history -->
        <div class="card p-6">
          <h4 class="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <span>📋</span> Recent Leave History
          </h4>
          <div v-if="myLeaves.length === 0" class="text-sm text-gray-400 text-center py-6">No leave requests yet.</div>
          <div v-else class="space-y-2 max-h-72 overflow-y-auto pr-1">
            <div v-for="l in myLeaves" :key="l._id"
              class="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-pink-50 transition-colors">
              <span class="text-lg">{{ leaveIcon(l.leaveType) }}</span>
              <div class="flex-1 min-w-0">
                <p class="text-xs font-semibold text-gray-700 capitalize">{{ l.leaveType }} Leave</p>
                <p class="text-xs text-gray-400">{{ formatDate(l.startDate) }} – {{ formatDate(l.endDate) }} · {{ dayCount(l.startDate, l.endDate) }}d</p>
              </div>
              <span :class="`badge-${l.status}`">{{ l.status }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const user = ref(JSON.parse(localStorage.getItem('user') || '{}'))
const myLeaves = ref([])
const balance = ref(null)

const balanceTypes = [
  { key: 'sick', label: 'Sick Leave', icon: '🤒', color: '#f87171' },
  { key: 'casual', label: 'Casual Leave', icon: '🌴', color: '#34d399' },
  { key: 'annual', label: 'Annual Leave', icon: '📅', color: '#60a5fa' },
  { key: 'maternity', label: 'Maternity', icon: '👶', color: '#f472b6' },
  { key: 'paternity', label: 'Paternity', icon: '👨‍👦', color: '#a78bfa' },
  { key: 'other', label: 'Other', icon: '📝', color: '#fbbf24' },
]

function countStatus(s) { return myLeaves.value.filter(l => l.status === s).length }
function leaveIcon(t) { return balanceTypes.find(b => b.key === t)?.icon || '📋' }
function formatDate(d) { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) }
function dayCount(s, e) { return Math.ceil((new Date(e) - new Date(s)) / (1000*60*60*24)) + 1 }

onMounted(async () => {
  try {
    const [leavesRes, balRes] = await Promise.all([
      api.get('/api/leaves'),
      user.value.role === 'employee' ? api.get('/api/balance/me') : Promise.resolve(null),
    ])
    myLeaves.value = leavesRes.data
    if (balRes) balance.value = balRes.data
  } catch {}
})
</script>
