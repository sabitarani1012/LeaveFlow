<template>
  <div class="max-w-5xl mx-auto px-4 py-10">
    <div class="mb-8 flex items-center gap-4">
      <div class="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm" style="background: linear-gradient(135deg, #dbeafe, #ede9fe);">
        <span class="text-2xl">👥</span>
      </div>
      <div>
        <h2 class="text-xl font-bold text-gray-900">Employee Directory</h2>
        <p class="text-sm text-gray-400">All registered employees and their leave stats</p>
      </div>
    </div>

    <!-- Search -->
    <div class="relative mb-6">
      <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
      </svg>
      <input v-model="search" class="input pl-9" placeholder="Search employees by name or email..." />
    </div>

    <div v-if="loading" class="card p-12 text-center">
      <div class="w-8 h-8 border-2 border-pink-200 border-t-pink-500 rounded-full animate-spin mx-auto mb-3"></div>
      <p class="text-gray-400 text-sm">Loading directory...</p>
    </div>

    <div v-else-if="filtered.length === 0" class="card p-12 text-center">
      <div class="text-4xl mb-3">🔍</div>
      <p class="text-gray-500">No employees found</p>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div v-for="emp in filtered" :key="emp._id"
        class="card p-5 hover:shadow-md transition-all hover:-translate-y-0.5">
        <div class="flex items-start gap-4">
          <div class="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0" style="background: linear-gradient(135deg, #e879a0, #818cf8);">
            {{ emp.name.charAt(0).toUpperCase() }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-semibold text-gray-800">{{ emp.name }}</p>
            <p class="text-xs text-gray-400 truncate">{{ emp.email }}</p>
            <p class="text-xs text-gray-400 mt-0.5">Joined {{ formatDate(emp.createdAt) }}</p>
          </div>
          <span class="text-xs px-2 py-1 rounded-full bg-blue-50 text-blue-600 font-medium flex-shrink-0">Employee</span>
        </div>

        <!-- Leave stats bar -->
        <div class="mt-4 grid grid-cols-4 gap-2 text-center">
          <div class="bg-gray-50 rounded-lg p-2">
            <p class="text-base font-bold text-gray-800">{{ emp.stats.total }}</p>
            <p class="text-xs text-gray-400">Total</p>
          </div>
          <div class="bg-amber-50 rounded-lg p-2">
            <p class="text-base font-bold text-amber-600">{{ emp.stats.pending }}</p>
            <p class="text-xs text-gray-400">Pending</p>
          </div>
          <div class="bg-emerald-50 rounded-lg p-2">
            <p class="text-base font-bold text-emerald-600">{{ emp.stats.approved }}</p>
            <p class="text-xs text-gray-400">Approved</p>
          </div>
          <div class="bg-rose-50 rounded-lg p-2">
            <p class="text-base font-bold text-rose-500">{{ emp.stats.rejected }}</p>
            <p class="text-xs text-gray-400">Rejected</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api'

const employees = ref([])
const loading = ref(true)
const search = ref('')

const filtered = computed(() => {
  const q = search.value.toLowerCase()
  return employees.value.filter(e => e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q))
})

function formatDate(d) { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) }

onMounted(async () => {
  try { const { data } = await api.get('/api/employees'); employees.value = data }
  catch {} finally { loading.value = false }
})
</script>
