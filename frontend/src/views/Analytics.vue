<template>
  <div class="max-w-6xl mx-auto px-4 py-10">
    <div class="mb-8 flex items-center gap-4">
      <div class="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm" style="background: linear-gradient(135deg, #d1fae5, #dbeafe);">
        <span class="text-2xl">📊</span>
      </div>
      <div>
        <h2 class="text-xl font-bold text-gray-900">Analytics</h2>
        <p class="text-sm text-gray-400">Leave trends and workforce insights</p>
      </div>
    </div>

    <div v-if="loading" class="card p-12 text-center">
      <div class="w-8 h-8 border-2 border-pink-200 border-t-pink-500 rounded-full animate-spin mx-auto mb-3"></div>
      <p class="text-gray-400 text-sm">Loading analytics...</p>
    </div>

    <template v-else>
      <!-- KPI row -->
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div class="card p-5 text-center col-span-1">
          <p class="text-3xl font-bold text-gray-900">{{ data.totalEmployees }}</p>
          <p class="text-xs text-gray-400 mt-1">👥 Employees</p>
        </div>
        <div class="card p-5 text-center col-span-1">
          <p class="text-3xl font-bold text-gray-900">{{ data.totalLeaves }}</p>
          <p class="text-xs text-gray-400 mt-1">📋 Total Requests</p>
        </div>
        <div class="card p-5 text-center col-span-1">
          <p class="text-3xl font-bold text-amber-600">{{ data.pending }}</p>
          <p class="text-xs text-gray-400 mt-1">⏳ Pending</p>
        </div>
        <div class="card p-5 text-center col-span-1">
          <p class="text-3xl font-bold text-emerald-600">{{ data.approved }}</p>
          <p class="text-xs text-gray-400 mt-1">✅ Approved</p>
        </div>
        <div class="card p-5 text-center col-span-2 md:col-span-1">
          <p class="text-3xl font-bold text-rose-500">{{ data.rejected }}</p>
          <p class="text-xs text-gray-400 mt-1">❌ Rejected</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

        <!-- Leave by type (horizontal bars) -->
        <div class="card p-6">
          <h4 class="text-sm font-semibold text-gray-700 mb-5">Leaves by Type</h4>
          <div class="space-y-3">
            <div v-for="t in typeChart" :key="t.type">
              <div class="flex justify-between text-xs mb-1">
                <span class="text-gray-600 font-medium">{{ t.icon }} {{ t.label }}</span>
                <span class="text-gray-500 font-semibold">{{ t.count }}</span>
              </div>
              <div class="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div class="h-full rounded-full transition-all duration-700"
                  :style="`width: ${maxType > 0 ? (t.count / maxType) * 100 : 0}%; background: ${t.color}`"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Leave by month -->
        <div class="card p-6">
          <h4 class="text-sm font-semibold text-gray-700 mb-5">Leave Requests by Month</h4>
          <div v-if="monthChart.length === 0" class="text-sm text-gray-400 text-center py-8">No data yet</div>
          <div v-else class="space-y-3">
            <div v-for="m in monthChart" :key="m.month">
              <div class="flex justify-between text-xs mb-1">
                <span class="text-gray-600 font-medium">{{ m.month }}</span>
                <span class="text-gray-500 font-semibold">{{ m.count }}</span>
              </div>
              <div class="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div class="h-full rounded-full transition-all duration-700"
                  :style="`width: ${maxMonth > 0 ? (m.count / maxMonth) * 100 : 0}%; background: linear-gradient(90deg, #e879a0, #818cf8)`"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Approval rate donut (CSS only) -->
        <div class="card p-6">
          <h4 class="text-sm font-semibold text-gray-700 mb-5">Approval Rate</h4>
          <div class="flex items-center gap-8">
            <div class="relative w-32 h-32 flex-shrink-0">
              <svg viewBox="0 0 36 36" class="w-32 h-32 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f3f4f6" stroke-width="3"/>
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#34d399" stroke-width="3"
                  stroke-dasharray="100" :stroke-dashoffset="100 - approvalRate" stroke-linecap="round"/>
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f87171" stroke-width="3"
                  stroke-dasharray="100" :stroke-dashoffset="100 - rejectionRate - approvalRate" stroke-linecap="round"
                  :style="`stroke-dashoffset: ${100 - rejectionRate}; transform-origin: center; transform: rotate(${approvalRate * 3.6}deg)`"/>
              </svg>
              <div class="absolute inset-0 flex flex-col items-center justify-center">
                <span class="text-xl font-bold text-gray-900">{{ approvalRate }}%</span>
                <span class="text-xs text-gray-400">approved</span>
              </div>
            </div>
            <div class="space-y-3">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-sm bg-emerald-400"></div>
                <span class="text-xs text-gray-600">Approved: {{ data.approved }}</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-sm bg-rose-400"></div>
                <span class="text-xs text-gray-600">Rejected: {{ data.rejected }}</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-sm bg-amber-300"></div>
                <span class="text-xs text-gray-600">Pending: {{ data.pending }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Insights card -->
        <div class="card p-6" style="background: linear-gradient(135deg, #fdf0f8, #f0f4ff);">
          <h4 class="text-sm font-semibold text-gray-700 mb-4">💡 Key Insights</h4>
          <ul class="space-y-3 text-sm text-gray-600">
            <li class="flex items-start gap-2">
              <span class="text-green-500 mt-0.5">●</span>
              <span>Most common leave: <strong>{{ mostCommonLeave }}</strong></span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-blue-500 mt-0.5">●</span>
              <span>Approval rate: <strong>{{ approvalRate }}%</strong> of reviewed requests</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-amber-500 mt-0.5">●</span>
              <span><strong>{{ data.pending }}</strong> request(s) awaiting review</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="text-pink-500 mt-0.5">●</span>
              <span>Average <strong>{{ avgLeavesPerEmployee }}</strong> requests per employee</span>
            </li>
          </ul>
        </div>

      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api'

const data = ref({})
const loading = ref(true)

const typeColors = {
  sick: { color: '#f87171', icon: '🤒', label: 'Sick Leave' },
  casual: { color: '#34d399', icon: '🌴', label: 'Casual' },
  annual: { color: '#60a5fa', icon: '📅', label: 'Annual' },
  maternity: { color: '#f472b6', icon: '👶', label: 'Maternity' },
  paternity: { color: '#a78bfa', icon: '👨‍👦', label: 'Paternity' },
  other: { color: '#fbbf24', icon: '📝', label: 'Other' },
}

const typeChart = computed(() => {
  if (!data.value.byType) return []
  return Object.entries(data.value.byType).map(([type, count]) => ({
    type, count, ...typeColors[type] || { color: '#9ca3af', icon: '📋', label: type }
  })).sort((a, b) => b.count - a.count)
})

const monthChart = computed(() => {
  if (!data.value.byMonth) return []
  return Object.entries(data.value.byMonth).map(([month, count]) => ({ month, count })).slice(-6)
})

const maxType = computed(() => Math.max(...typeChart.value.map(t => t.count), 1))
const maxMonth = computed(() => Math.max(...monthChart.value.map(m => m.count), 1))

const approvalRate = computed(() => {
  const total = (data.value.approved || 0) + (data.value.rejected || 0)
  return total === 0 ? 0 : Math.round((data.value.approved / total) * 100)
})

const rejectionRate = computed(() => {
  const total = (data.value.approved || 0) + (data.value.rejected || 0)
  return total === 0 ? 0 : Math.round((data.value.rejected / total) * 100)
})

const mostCommonLeave = computed(() => {
  if (!typeChart.value.length) return 'N/A'
  return typeChart.value[0].label
})

const avgLeavesPerEmployee = computed(() => {
  if (!data.value.totalEmployees) return 0
  return (data.value.totalLeaves / data.value.totalEmployees).toFixed(1)
})

onMounted(async () => {
  try { const { data: d } = await api.get('/api/employees/analytics'); data.value = d }
  catch {} finally { loading.value = false }
})
</script>
