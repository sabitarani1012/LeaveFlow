<template>
  <div class="max-w-2xl mx-auto px-4 py-10">

    <!-- Page header -->
    <div class="mb-8 flex items-center gap-4">
      <div class="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm" style="background: linear-gradient(135deg, #fce7f3, #ede9fe);">
        <svg class="w-6 h-6" style="color: #e879a0;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>
      </div>
      <div>
        <h2 class="text-xl font-bold text-gray-900">Apply for Leave</h2>
        <p class="text-sm text-gray-400">Submit a new leave request for approval</p>
      </div>
    </div>

    <div class="card p-8">
      <div v-if="error" class="mb-5 p-3 bg-rose-50 border border-rose-100 text-rose-600 text-sm rounded-xl flex items-center gap-2">
        <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        {{ error }}
      </div>
      <div v-if="success" class="mb-5 p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm rounded-xl flex items-center gap-2">
        <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        Leave request submitted successfully!
        <router-link to="/dashboard" class="underline font-medium ml-1">View all requests →</router-link>
      </div>

      <div class="space-y-5">

        <!-- Leave Type -->
        <div>
          <label class="block text-xs font-semibold text-gray-600 mb-2">Leave Type</label>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="t in leaveTypes"
              :key="t.value"
              @click="form.leaveType = t.value"
              :class="form.leaveType === t.value ? 'border-transparent text-white shadow-md' : 'bg-white text-gray-500 border-gray-200 hover:border-pink-200 hover:bg-pink-50'"
              :style="form.leaveType === t.value ? 'background: linear-gradient(135deg, #e879a0, #818cf8)' : ''"
              class="py-2.5 px-3 text-xs font-medium rounded-xl border transition-all text-center"
            >
              <span class="block text-base mb-0.5">{{ t.icon }}</span>
              {{ t.label }}
            </button>
          </div>
        </div>

        <!-- "Other" description field — only shown when Other is selected -->
        <div v-if="form.leaveType === 'other'" class="transition-all">
          <label class="block text-xs font-semibold text-gray-600 mb-1.5">
            Specify the type of leave <span class="text-rose-400">*</span>
          </label>
          <input
            v-model="form.otherLeaveLabel"
            type="text"
            class="input"
            placeholder="e.g. Bereavement, Study leave, Jury duty..."
            maxlength="60"
          />
          <p class="text-xs text-gray-400 mt-1">Briefly name the leave type so your employer understands.</p>
        </div>

        <!-- Dates -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-gray-600 mb-1.5">Start Date</label>
            <input v-model="form.startDate" type="date" class="input" :min="today" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-600 mb-1.5">End Date</label>
            <input v-model="form.endDate" type="date" class="input" :min="form.startDate || today" />
          </div>
        </div>

        <!-- Duration indicator -->
        <div v-if="form.startDate && form.endDate && form.endDate >= form.startDate" class="flex items-center gap-2 text-xs text-indigo-600 bg-indigo-50 rounded-xl px-4 py-2.5 border border-indigo-100">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
          </svg>
          Duration: <strong>{{ dayCount(form.startDate, form.endDate) }} day(s)</strong>
        </div>

        <!-- Reason -->
        <div>
          <label class="block text-xs font-semibold text-gray-600 mb-1.5">Reason</label>
          <textarea
            v-model="form.reason"
            class="input resize-none"
            rows="3"
            placeholder="Briefly describe the reason for your leave..."
            maxlength="300"
          ></textarea>
          <p class="text-xs text-gray-400 mt-1">{{ form.reason.length }}/300 characters</p>
        </div>

        <!-- Actions -->
        <div class="flex gap-3 pt-2">
          <button @click="submit" :disabled="loading" class="btn-primary flex-1 py-2.5">
            {{ loading ? 'Submitting...' : 'Submit Request' }}
          </button>
          <router-link to="/dashboard" class="btn-ghost px-6">Cancel</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import api from '../api'

const leaveTypes = [
  { value: 'sick', label: 'Sick Leave', icon: '🤒' },
  { value: 'casual', label: 'Casual Leave', icon: '🌴' },
  { value: 'annual', label: 'Annual Leave', icon: '📅' },
  { value: 'maternity', label: 'Maternity', icon: '👶' },
  { value: 'paternity', label: 'Paternity', icon: '👨‍👦' },
  { value: 'other', label: 'Other', icon: '📝' },
]
const today = new Date().toISOString().split('T')[0]

const form = ref({ leaveType: '', otherLeaveLabel: '', startDate: '', endDate: '', reason: '' })
const error = ref('')
const success = ref(false)
const loading = ref(false)

function dayCount(start, end) {
  const diff = new Date(end) - new Date(start)
  return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1
}

async function submit() {
  error.value = ''
  success.value = false

  if (!form.value.leaveType) { error.value = 'Please select a leave type'; return }
  if (form.value.leaveType === 'other' && !form.value.otherLeaveLabel.trim()) {
    error.value = 'Please specify the type of leave'; return
  }
  if (!form.value.startDate || !form.value.endDate) { error.value = 'Please select start and end dates'; return }
  if (form.value.endDate < form.value.startDate) { error.value = 'End date must be on or after start date'; return }
  if (!form.value.reason.trim() || form.value.reason.trim().length < 5) { error.value = 'Please provide a reason (min 5 characters)'; return }

  // Build reason: if "other", prepend the label
  const reason = form.value.leaveType === 'other'
    ? `[${form.value.otherLeaveLabel.trim()}] ${form.value.reason.trim()}`
    : form.value.reason.trim()

  loading.value = true
  try {
    await api.post('/api/leaves', {
      leaveType: form.value.leaveType,
      startDate: form.value.startDate,
      endDate: form.value.endDate,
      reason,
    })
    success.value = true
    form.value = { leaveType: '', otherLeaveLabel: '', startDate: '', endDate: '', reason: '' }
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to submit'
  } finally {
    loading.value = false
  }
}
</script>
