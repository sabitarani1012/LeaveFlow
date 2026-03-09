<template>
  <div class="min-h-[calc(100vh-128px)] flex">

    <!-- Left illustration panel -->
    <div class="hidden lg:flex flex-col justify-center items-center flex-1 px-12 py-16" style="background: linear-gradient(135deg, #e0f2fe 0%, #ede9fe 100%);">
      <img src="https://undraw.co/api/illustrations/undraw_team_collaboration_re_ow29.svg"
           onerror="this.style.display='none'"
           alt="Team"
           class="w-72 mb-8 drop-shadow-md" />
      <h2 class="text-2xl font-bold text-gray-800 text-center mb-3">Join Your Team on LeaveFlow</h2>
      <p class="text-gray-500 text-center text-sm max-w-xs leading-relaxed">Whether you're an employee or an HR manager, LeaveFlow keeps everyone on the same page.</p>

      <div class="mt-8 grid grid-cols-2 gap-4 w-full max-w-xs">
        <div class="bg-white rounded-xl p-4 text-center shadow-sm border border-blue-100">
          <div class="text-2xl font-bold" style="color: #818cf8;">👩‍💼</div>
          <p class="text-xs font-semibold text-gray-700 mt-1">Employee</p>
          <p class="text-xs text-gray-400 mt-0.5">Apply & track</p>
        </div>
        <div class="bg-white rounded-xl p-4 text-center shadow-sm border border-pink-100">
          <div class="text-2xl font-bold" style="color: #e879a0;">🏢</div>
          <p class="text-xs font-semibold text-gray-700 mt-1">Employer</p>
          <p class="text-xs text-gray-400 mt-0.5">Review & approve</p>
        </div>
      </div>
    </div>

    <!-- Right form panel -->
    <div class="flex flex-col justify-center items-center flex-1 px-6 py-12">
      <div class="w-full max-w-sm">
        <div class="mb-8">
          <h1 class="text-2xl font-bold text-gray-900">Create your account</h1>
          <p class="text-sm text-gray-400 mt-1">Get started with LeaveFlow for free</p>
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
              <label class="block text-xs font-semibold text-gray-600 mb-1.5">Full Name</label>
              <input v-model="form.name" type="text" class="input" placeholder="Jane Smith" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-600 mb-1.5">Email address</label>
              <input v-model="form.email" type="email" class="input" placeholder="you@company.com" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-600 mb-1.5">Password</label>
              <input v-model="form.password" type="password" class="input" placeholder="Min. 6 characters" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-600 mb-1.5">I am joining as</label>
              <div class="grid grid-cols-2 gap-2">
                <button
                  v-for="r in ['employee', 'employer']"
                  :key="r"
                  @click="form.role = r"
                  :class="form.role === r ? 'text-white border-transparent shadow-md' : 'bg-white text-gray-500 border-gray-200 hover:border-pink-200'"
                  :style="form.role === r ? 'background: linear-gradient(135deg, #e879a0, #818cf8)' : ''"
                  class="py-2.5 text-sm font-medium rounded-xl border transition-all capitalize"
                >{{ r }}</button>
              </div>
            </div>
            <button @click="submit" :disabled="loading" class="btn-primary w-full py-2.5 mt-2">
              {{ loading ? 'Creating account...' : 'Create account' }}
            </button>
          </div>
        </div>

        <p class="text-center text-sm text-gray-400 mt-5">
          Already have an account?
          <router-link to="/login" class="font-semibold hover:underline" style="color: #e879a0;">Sign in</router-link>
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
const form = ref({ name: '', email: '', password: '', role: 'employee' })
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  if (!form.value.name || !form.value.email || !form.value.password) { error.value = 'Please fill in all fields'; return }
  loading.value = true
  try {
    const { data } = await api.post('/api/auth/signup', form.value)
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    router.push('/dashboard')
  } catch (err) {
    error.value = err.response?.data?.message || 'Signup failed'
  } finally {
    loading.value = false
  }
}
</script>
