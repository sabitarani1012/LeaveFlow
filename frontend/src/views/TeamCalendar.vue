<template>
  <div class="max-w-5xl mx-auto px-4 py-10">
    <div class="mb-8 flex items-center gap-4">
      <div class="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm" style="background: linear-gradient(135deg, #e0f2fe, #ede9fe);">
        <span class="text-2xl">📅</span>
      </div>
      <div>
        <h2 class="text-xl font-bold text-gray-900">Team Calendar</h2>
        <p class="text-sm text-gray-400">See who's on approved leave this month</p>
      </div>
    </div>

    <!-- Month navigation -->
    <div class="card p-6 mb-6">
      <div class="flex items-center justify-between mb-6">
        <button @click="prevMonth" class="btn-ghost px-3 py-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
        </button>
        <h3 class="text-base font-bold text-gray-800">{{ monthLabel }}</h3>
        <button @click="nextMonth" class="btn-ghost px-3 py-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </button>
      </div>

      <!-- Day headers -->
      <div class="grid grid-cols-7 gap-1 mb-2">
        <div v-for="d in ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']" :key="d"
          class="text-center text-xs font-semibold text-gray-400 py-1">{{ d }}</div>
      </div>

      <!-- Calendar grid -->
      <div class="grid grid-cols-7 gap-1">
        <div v-for="(day, i) in calendarDays" :key="i"
          class="min-h-16 rounded-xl p-1.5 transition-colors"
          :class="day ? (isToday(day) ? 'bg-pink-50 border border-pink-200' : 'bg-gray-50 hover:bg-blue-50') : ''"
        >
          <template v-if="day">
            <p class="text-xs font-semibold mb-1" :class="isToday(day) ? 'text-pink-600' : 'text-gray-600'">{{ day }}</p>
            <div v-for="leave in leavesOnDay(day)" :key="leave._id"
              class="text-xs px-1.5 py-0.5 rounded-md mb-0.5 truncate font-medium"
              :style="`background: ${leaveTypeColor(leave.leaveType).bg}; color: ${leaveTypeColor(leave.leaveType).text}`"
              :title="`${leave.employee?.name} — ${leave.leaveType}`"
            >
              {{ leave.employee?.name?.split(' ')[0] }}
            </div>
          </template>
        </div>
      </div>
    </div>

    <!-- Legend + who's on leave this month -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Legend -->
      <div class="card p-5">
        <h4 class="text-sm font-semibold text-gray-700 mb-3">Leave Type Colors</h4>
        <div class="grid grid-cols-2 gap-2">
          <div v-for="t in leaveTypes" :key="t.value" class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-sm flex-shrink-0" :style="`background: ${t.color}`"></div>
            <span class="text-xs text-gray-600">{{ t.icon }} {{ t.label }}</span>
          </div>
        </div>
      </div>

      <!-- On leave this month -->
      <div class="card p-5">
        <h4 class="text-sm font-semibold text-gray-700 mb-3">On Leave This Month</h4>
        <div v-if="thisMonthLeaves.length === 0" class="text-xs text-gray-400 py-4 text-center">No approved leaves this month</div>
        <div v-else class="space-y-2 max-h-48 overflow-y-auto">
          <div v-for="l in thisMonthLeaves" :key="l._id" class="flex items-center gap-3 p-2 rounded-lg bg-gray-50">
            <div class="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style="background: linear-gradient(135deg, #e879a0, #818cf8);">
              {{ (l.employee?.name || 'U').charAt(0) }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-xs font-semibold text-gray-700 truncate">{{ l.employee?.name }}</p>
              <p class="text-xs text-gray-400">{{ leaveTypeIcon(l.leaveType) }} {{ l.leaveType }} · {{ formatDate(l.startDate) }} – {{ formatDate(l.endDate) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api'

const leaves = ref([])
const today = new Date()
const currentYear = ref(today.getFullYear())
const currentMonth = ref(today.getMonth())

const leaveTypes = [
  { value: 'sick', label: 'Sick', icon: '🤒', color: '#fca5a5', bg: '#fef2f2', text: '#dc2626' },
  { value: 'casual', label: 'Casual', icon: '🌴', color: '#6ee7b7', bg: '#ecfdf5', text: '#059669' },
  { value: 'annual', label: 'Annual', icon: '📅', color: '#93c5fd', bg: '#eff6ff', text: '#2563eb' },
  { value: 'maternity', label: 'Maternity', icon: '👶', color: '#f9a8d4', bg: '#fdf2f8', text: '#db2777' },
  { value: 'paternity', label: 'Paternity', icon: '👨‍👦', color: '#c4b5fd', bg: '#f5f3ff', text: '#7c3aed' },
  { value: 'other', label: 'Other', icon: '📝', color: '#fcd34d', bg: '#fffbeb', text: '#d97706' },
]

function leaveTypeColor(type) {
  return leaveTypes.find(t => t.value === type) || { bg: '#f3f4f6', text: '#6b7280' }
}
function leaveTypeIcon(type) { return leaveTypes.find(t => t.value === type)?.icon || '📋' }

const monthLabel = computed(() => new Date(currentYear.value, currentMonth.value, 1).toLocaleString('default', { month: 'long', year: 'numeric' }))

const calendarDays = computed(() => {
  const first = new Date(currentYear.value, currentMonth.value, 1).getDay()
  const days = new Date(currentYear.value, currentMonth.value + 1, 0).getDate()
  const arr = []
  for (let i = 0; i < first; i++) arr.push(null)
  for (let d = 1; d <= days; d++) arr.push(d)
  return arr
})

function isToday(day) {
  return day === today.getDate() && currentMonth.value === today.getMonth() && currentYear.value === today.getFullYear()
}

function leavesOnDay(day) {
  const d = new Date(currentYear.value, currentMonth.value, day)
  return leaves.value.filter(l => {
    const s = new Date(l.startDate), e = new Date(l.endDate)
    s.setHours(0,0,0,0); e.setHours(23,59,59,999)
    return d >= s && d <= e
  }).slice(0, 3)
}

const thisMonthLeaves = computed(() => {
  return leaves.value.filter(l => {
    const s = new Date(l.startDate), e = new Date(l.endDate)
    const mStart = new Date(currentYear.value, currentMonth.value, 1)
    const mEnd = new Date(currentYear.value, currentMonth.value + 1, 0)
    return s <= mEnd && e >= mStart
  })
})

function prevMonth() {
  if (currentMonth.value === 0) { currentMonth.value = 11; currentYear.value-- }
  else currentMonth.value--
}
function nextMonth() {
  if (currentMonth.value === 11) { currentMonth.value = 0; currentYear.value++ }
  else currentMonth.value++
}
function formatDate(d) { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) }

onMounted(async () => {
  try { const { data } = await api.get('/api/leaves/calendar'); leaves.value = data }
  catch {}
})
</script>
