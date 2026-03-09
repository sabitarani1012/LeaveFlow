<template>
  <div class="max-w-4xl mx-auto px-4 py-10">

    <!-- Header -->
    <div class="mb-8 flex items-center gap-4">
      <div class="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm" style="background: linear-gradient(135deg, #d1fae5, #dbeafe);">
        <span class="text-2xl">⚙️</span>
      </div>
      <div>
        <h2 class="text-xl font-bold text-gray-900">Leave Policy Settings</h2>
        <p class="text-sm text-gray-400">Set the maximum annual leave days allowed per type for all employees</p>
      </div>
    </div>

    <!-- Info banner -->
    <div class="rounded-2xl p-4 mb-8 flex items-start gap-3 border" style="background: #eff6ff; border-color: #bfdbfe;">
      <svg class="w-5 h-5 mt-0.5 flex-shrink-0" style="color: #3b82f6;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
      </svg>
      <p class="text-sm" style="color: #1d4ed8;">
        Changes apply to <strong>all employees</strong> and update their leave balance totals immediately.
        Existing used days are preserved — only the total allocation changes.
      </p>
    </div>

    <div v-if="loading" class="card p-12 text-center">
      <div class="w-8 h-8 border-2 border-pink-200 border-t-pink-500 rounded-full animate-spin mx-auto mb-3"></div>
      <p class="text-gray-400 text-sm">Loading policy...</p>
    </div>

    <template v-else>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
        <div v-for="t in leaveTypes" :key="t.key"
          class="card p-6 hover:shadow-md transition-shadow">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center text-xl" :style="`background: ${t.bg}`">
              {{ t.icon }}
            </div>
            <div>
              <p class="font-semibold text-gray-800 text-sm">{{ t.label }}</p>
              <p class="text-xs text-gray-400">{{ t.desc }}</p>
            </div>
          </div>

          <label class="block text-xs font-semibold text-gray-500 mb-1.5">Max days per year</label>
          <div class="flex items-center gap-3">
            <div class="flex-1 relative">
              <input
                v-model.number="form[t.key]"
                type="number"
                min="0"
                max="365"
                class="input pr-12 text-center text-lg font-bold"
                :style="`color: ${t.color}`"
              />
              <span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">days</span>
            </div>
            <div class="flex flex-col gap-1">
              <button @click="form[t.key] = Math.min(365, (form[t.key] || 0) + 1)"
                class="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-gray-100 text-gray-500 border border-gray-200 text-sm">+</button>
              <button @click="form[t.key] = Math.max(0, (form[t.key] || 0) - 1)"
                class="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-gray-100 text-gray-500 border border-gray-200 text-sm">−</button>
            </div>
          </div>

          <!-- Changed indicator -->
          <div v-if="form[t.key] !== original[t.key]" class="mt-2 flex items-center gap-1 text-xs" style="color: #e879a0;">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/>
            </svg>
            Changed from {{ original[t.key] }} → {{ form[t.key] }} days
          </div>
        </div>
      </div>

      <!-- Save / reset -->
      <div class="card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p class="text-sm font-semibold text-gray-700">
            {{ hasChanges ? '⚠️ You have unsaved changes' : '✅ Policy is up to date' }}
          </p>
          <p v-if="policy.updatedBy" class="text-xs text-gray-400 mt-0.5">
            Last updated by <strong>{{ policy.updatedBy?.name }}</strong> · {{ formatDate(policy.updatedAt) }}
          </p>
        </div>
        <div class="flex gap-3">
          <button @click="resetForm" :disabled="!hasChanges" class="btn-ghost">Reset</button>
          <button @click="save" :disabled="!hasChanges || saving" class="btn-primary px-8">
            {{ saving ? 'Saving...' : 'Save Policy' }}
          </button>
        </div>
      </div>

      <!-- Success toast -->
      <div v-if="saved" class="fixed bottom-6 right-6 bg-white rounded-2xl shadow-2xl border border-emerald-100 p-4 flex items-center gap-3 z-50 animate-bounce-in">
        <div class="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
          <svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
          </svg>
        </div>
        <div>
          <p class="text-sm font-semibold text-gray-800">Policy saved!</p>
          <p class="text-xs text-gray-400">All employee balances updated.</p>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api'

const policy = ref({})
const form = ref({})
const original = ref({})
const loading = ref(true)
const saving = ref(false)
const saved = ref(false)

const leaveTypes = [
  { key: 'sick', label: 'Sick Leave', icon: '🤒', desc: 'Medical illness or injury', bg: '#fef2f2', color: '#dc2626' },
  { key: 'casual', label: 'Casual Leave', icon: '🌴', desc: 'Personal or miscellaneous', bg: '#f0fdf4', color: '#16a34a' },
  { key: 'annual', label: 'Annual Leave', icon: '📅', desc: 'Planned vacation days', bg: '#eff6ff', color: '#2563eb' },
  { key: 'maternity', label: 'Maternity Leave', icon: '👶', desc: 'For new mothers', bg: '#fdf2f8', color: '#db2777' },
  { key: 'paternity', label: 'Paternity Leave', icon: '👨‍👦', desc: 'For new fathers', bg: '#f5f3ff', color: '#7c3aed' },
  { key: 'other', label: 'Other Leave', icon: '📝', desc: 'Bereavement, study, etc.', bg: '#fffbeb', color: '#d97706' },
]

const hasChanges = computed(() =>
  leaveTypes.some(t => form.value[t.key] !== original.value[t.key])
)

function resetForm() {
  leaveTypes.forEach(t => { form.value[t.key] = original.value[t.key] })
}

async function save() {
  saving.value = true
  try {
    const { data } = await api.patch('/api/policy', form.value)
    policy.value = data
    const snap = {}
    leaveTypes.forEach(t => { snap[t.key] = data[t.key] })
    original.value = { ...snap }
    form.value = { ...snap }
    saved.value = true
    setTimeout(() => { saved.value = false }, 3000)
  } catch (err) {
    alert(err.response?.data?.message || 'Failed to save')
  } finally {
    saving.value = false
  }
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

onMounted(async () => {
  try {
    const { data } = await api.get('/api/policy')
    policy.value = data
    const snap = {}
    leaveTypes.forEach(t => { snap[t.key] = data[t.key] })
    original.value = { ...snap }
    form.value = { ...snap }
  } catch {} finally { loading.value = false }
})
</script>
