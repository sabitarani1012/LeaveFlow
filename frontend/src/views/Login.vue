<template>
  <div class="min-h-[calc(100vh-128px)] flex">

    <!-- Left illustration panel -->
    <div class="hidden lg:flex flex-col justify-center items-center flex-1 px-12 py-16" style="background: linear-gradient(135deg, #fce7f3 0%, #ede9fe 100%);">
      <img src="https://undraw.co/api/illustrations/undraw_time_management_re_tk5w.svg"
           onerror="this.style.display='none'"
           alt="Leave Management"
           class="w-72 mb-8 drop-shadow-md" />
      <h2 class="text-2xl font-bold text-gray-800 text-center mb-3">Manage Leave Effortlessly</h2>
      <p class="text-gray-500 text-center text-sm max-w-xs leading-relaxed">Apply, track, and approve leave requests — all in one place. Built for modern teams.</p>

      <!-- Feature bullets -->
      <div class="mt-8 space-y-3 w-full max-w-xs">
        <div v-for="f in features" :key="f" class="flex items-center gap-3 text-sm text-gray-600">
          <div class="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style="background: linear-gradient(135deg, #e879a0, #818cf8);">
            <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/>
            </svg>
          </div>
          {{ f }}
        </div>
      </div>
    </div>

    <!-- Right form panel -->
    <div class="flex flex-col justify-center items-center flex-1 px-6 py-12">
      <div class="w-full max-w-sm">
        <div class="mb-8">
          <h1 class="text-2xl font-bold text-gray-900">Welcome back</h1>
          <p class="text-sm text-gray-400 mt-1">Sign in to your LeaveFlow account</p>
        </div>

        <div class="card p-7">
          <div v-if="error" class="mb-4 p-3 bg-rose-50 border border-rose-100 text-rose-600 text-sm rounded-xl flex items-center gap-2">
            <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            {{ error }}
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold text-gray-600 mb-1.5">Email address</label>
              <input v-model="form.email" type="email" class="input" placeholder="you@company.com" @keyup.enter="submit" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-600 mb-1.5">Password</label>
              <input v-model="form.password" type="password" class="input" placeholder="Enter your password" @keyup.enter="submit" />
            </div>
            <button @click="submit" :disabled="loading" class="btn-primary w-full mt-2 py-2.5">
              {{ loading ? 'Signing in...' : 'Sign in' }}
            </button>
          </div>
        </div>

        <p class="text-center text-sm text-gray-400 mt-5">
          Don't have an account?
          <router-link to="/signup" class="font-semibold hover:underline" style="color: #e879a0;">Create one free</router-link>
        </p>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api'

const router = useRouter()
const form = ref({ email: '', password: '' })
const error = ref('')
const loading = ref(false)
const features = [
  'Apply for leave in seconds',
  'Real-time approval tracking',
  'Role-based access for employers',
  'Secure JWT authentication',
]

async function submit() {
  error.value = ''
  if (!form.value.email || !form.value.password) { error.value = 'Please fill in all fields'; return }
  loading.value = true
  try {
    const { data } = await api.post('/api/auth/login', form.value)
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    router.push('/dashboard')
  } catch (err) {
    error.value = err.response?.data?.message || 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>
