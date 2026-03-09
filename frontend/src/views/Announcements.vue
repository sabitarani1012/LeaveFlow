<template>
  <div class="max-w-4xl mx-auto px-4 py-10">
    <div class="mb-8 flex items-start justify-between">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm" style="background: linear-gradient(135deg, #fef9c3, #fde68a);">
          <span class="text-2xl">📢</span>
        </div>
        <div>
          <h2 class="text-xl font-bold text-gray-900">Announcements</h2>
          <p class="text-sm text-gray-400">Company-wide updates and notices</p>
        </div>
      </div>
      <button v-if="user.role === 'employer'" @click="showForm = !showForm"
        class="btn-primary px-5 py-2.5 flex items-center gap-2">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        New Announcement
      </button>
    </div>

    <!-- Create form -->
    <div v-if="showForm && user.role === 'employer'" class="card p-6 mb-6 border-l-4" style="border-left-color: #e879a0;">
      <h3 class="text-sm font-semibold text-gray-700 mb-4">Create Announcement</h3>
      <div class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1.5">Title</label>
          <input v-model="form.title" class="input" placeholder="e.g. Office Closed – Diwali Holiday" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1.5">Message</label>
          <textarea v-model="form.body" class="input resize-none" rows="3" placeholder="Write your announcement here..."></textarea>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1.5">Priority</label>
          <div class="flex gap-2">
            <button v-for="p in priorities" :key="p.value" @click="form.priority = p.value"
              class="px-4 py-2 rounded-xl text-xs font-semibold transition-all capitalize"
              :style="`background: ${p.bg}; color: ${p.color}; ${form.priority === p.value ? 'outline: 2px solid ' + p.color + '; outline-offset: 2px' : ''}`"
            >{{ p.icon }} {{ p.label }}</button>
          </div>
        </div>
        <div class="flex gap-3">
          <button @click="create" :disabled="creating" class="btn-primary px-6">
            {{ creating ? 'Posting...' : 'Post Announcement' }}
          </button>
          <button @click="showForm = false" class="btn-ghost">Cancel</button>
        </div>
      </div>
    </div>

    <!-- List -->
    <div v-if="loading" class="card p-12 text-center text-gray-400 text-sm">
      <div class="w-8 h-8 border-2 border-pink-200 border-t-pink-500 rounded-full animate-spin mx-auto mb-3"></div>
      Loading announcements...
    </div>
    <div v-else-if="items.length === 0" class="card p-16 text-center">
      <div class="text-5xl mb-3">📭</div>
      <p class="text-gray-500 font-medium">No announcements yet</p>
      <p class="text-gray-400 text-sm mt-1">Check back later for company updates.</p>
    </div>
    <div v-else class="space-y-4">
      <div v-for="item in items" :key="item._id"
        class="card p-6 hover:shadow-md transition-shadow border-l-4"
        :style="`border-left-color: ${priorityColor(item.priority)}`"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-2">
              <span class="text-sm font-bold text-gray-900">{{ item.title }}</span>
              <span class="text-xs px-2 py-0.5 rounded-full font-semibold capitalize"
                :style="`background: ${priorityBg(item.priority)}; color: ${priorityColor(item.priority)}`">
                {{ item.priority }}
              </span>
            </div>
            <p class="text-sm text-gray-600 leading-relaxed">{{ item.body }}</p>
            <p class="text-xs text-gray-400 mt-3 flex items-center gap-1">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
              Posted by <strong class="text-gray-600">{{ item.createdBy?.name }}</strong> · {{ formatDate(item.createdAt) }}
            </p>
          </div>
          <button v-if="user.role === 'employer'" @click="remove(item._id)"
            class="text-gray-300 hover:text-red-400 transition-colors flex-shrink-0">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const user = ref(JSON.parse(localStorage.getItem('user') || '{}'))
const items = ref([])
const loading = ref(true)
const showForm = ref(false)
const creating = ref(false)
const form = ref({ title: '', body: '', priority: 'normal' })

const priorities = [
  { value: 'normal', label: 'Normal', icon: '💬', bg: '#f0fdf4', color: '#16a34a' },
  { value: 'important', label: 'Important', icon: '⚠️', bg: '#fffbeb', color: '#d97706' },
  { value: 'urgent', label: 'Urgent', icon: '🚨', bg: '#fff1f2', color: '#e11d48' },
]

function priorityColor(p) { return priorities.find(x => x.value === p)?.color || '#9ca3af' }
function priorityBg(p) { return priorities.find(x => x.value === p)?.bg || '#f9fafb' }

async function fetchItems() {
  loading.value = true
  try { const { data } = await api.get('/api/announcements'); items.value = data }
  catch (err) { console.error(err) }
  finally { loading.value = false }
}

async function create() {
  if (!form.value.title || !form.value.body) return
  creating.value = true
  try {
    const { data } = await api.post('/api/announcements', form.value)
    items.value.unshift(data)
    form.value = { title: '', body: '', priority: 'normal' }
    showForm.value = false
  } catch (err) { alert(err.response?.data?.message || 'Failed') }
  finally { creating.value = false }
}

async function remove(id) {
  if (!confirm('Delete this announcement?')) return
  try { await api.delete(`/api/announcements/${id}`); items.value = items.value.filter(i => i._id !== id) }
  catch {}
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

onMounted(fetchItems)
</script>