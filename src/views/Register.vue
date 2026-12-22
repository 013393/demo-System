
<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-100 p-4">
    <div class="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl"></div>
    <div class="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl"></div>

    <div class="relative grid w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-blue-900/10 lg:min-h-[680px] lg:grid-cols-2">

      <div class="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-12 text-white lg:flex">
        <div class="absolute -right-28 -top-28 h-80 w-80 rounded-full border border-white/10"></div>
        <div class="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10"></div>
        <div class="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-white/5 blur-2xl"></div>

        <div class="relative z-10">
          <div class="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-lg backdrop-blur">
            <el-icon :size="30"><Monitor /></el-icon>
          </div>

          <h1 class="mt-6 text-3xl font-black tracking-widest">SALE MINI</h1>
          <p class="mt-2 text-sm text-blue-100">Smart Business Management System</p>
        </div>

        <div class="relative z-10">
          <div class="mb-6 h-1 w-12 rounded-full bg-blue-200"></div>

          <h2 class="text-4xl font-bold leading-tight tracking-tight">
            Manage your business
            <br />
            with confidence.
          </h2>

          <p class="mt-5 max-w-sm text-sm leading-7 text-blue-100">
            Everything you need to manage sales, inventory, customers and your business in one place.
          </p>

          <div class="mt-10 space-y-5">
            <div class="flex items-center gap-3">
              <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <el-icon :size="19"><CircleCheck /></el-icon>
              </div>
              <span class="text-sm text-blue-50">Easy business management</span>
            </div>

            <div class="flex items-center gap-3">
              <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <el-icon :size="19"><CircleCheck /></el-icon>
              </div>
              <span class="text-sm text-blue-50">Track sales and inventory</span>
            </div>

            <div class="flex items-center gap-3">
              <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <el-icon :size="19"><CircleCheck /></el-icon>
              </div>
              <span class="text-sm text-blue-50">Simple and intuitive interface</span>
            </div>
          </div>
        </div>

        <p class="relative z-10 text-xs text-blue-200">
          © 2026 SALE MINI. All rights reserved.
        </p>
      </div>

      <div class="flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div class="w-full max-w-md">

          <div class="mb-9 flex items-center justify-center gap-3 lg:hidden">
            <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200">
              <el-icon :size="25"><Monitor /></el-icon>
            </div>
            <span class="text-xl font-black tracking-wider text-slate-800">SALE MINI</span>
          </div>

          <div class="mb-8">
            <div class="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-bold tracking-widest text-blue-600">
              <span class="h-1.5 w-1.5 rounded-full bg-blue-600"></span>
              GET STARTED
            </div>

            <h2 class="text-3xl font-extrabold tracking-tight text-slate-800">
              Create your account
            </h2>

            <p class="mt-2 text-sm text-slate-400">
              Enter your details to get started today.
            </p>
          </div>

          <el-form @submit.prevent="handleRegister" label-position="top">

            <el-form-item label="Full Name">
              <el-input
                v-model="name"
                size="large"
                placeholder="Enter your full name"
                autocomplete="name"
                :prefix-icon="User"
              />
            </el-form-item>

            <el-form-item label="Email Address">
              <el-input
                v-model="email"
                type="email"
                size="large"
                placeholder="name@example.com"
                autocomplete="email"
                :prefix-icon="Message"
              />
            </el-form-item>

            <el-form-item label="Password">
              <el-input
                v-model="password"
                type="password"
                size="large"
                placeholder="Create a password"
                show-password
                autocomplete="new-password"
                :prefix-icon="Lock"
              />
              <p class="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                <el-icon><InfoFilled /></el-icon>
                Use at least 6 characters.
              </p>
            </el-form-item>

            <el-form-item label="Confirm Password">
              <el-input
                v-model="confirmPassword"
                type="password"
                size="large"
                placeholder="Re-enter your password"
                show-password
                autocomplete="new-password"
                :prefix-icon="Key"
                @keyup.enter="handleRegister"
              />
            </el-form-item>

            <el-button
              native-type="submit"
              type="primary"
              size="large"
              class="!mt-2 !h-12 !w-full !rounded-xl !border-0 !bg-gradient-to-r !from-blue-600 !to-indigo-600 !font-bold !shadow-lg !shadow-blue-200 !transition-all hover:!-translate-y-0.5 hover:!from-blue-700 hover:!to-indigo-700"
              :loading="loading"
            >
              Create Account
              <el-icon class="ml-2"><ArrowRight /></el-icon>
            </el-button>
          </el-form>

          <div class="mt-7 flex items-center justify-center gap-1.5 text-sm">
            <span class="text-slate-400">Already have an account?</span>
            <RouterLink to="/login" class="font-bold text-blue-600 transition hover:text-indigo-600">
              Sign in
            </RouterLink>
          </div>

          <div class="mt-8 flex items-center justify-center gap-2 border-t border-slate-100 pt-5 text-[11px] text-slate-400">
            <el-icon class="text-emerald-500"><Lock /></el-icon>
            Your account information is stored on this device.
          </div>

        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Monitor,
  User,
  Message,
  Lock,
  Key,
  CircleCheck,
  ArrowRight,
  InfoFilled
} from '@element-plus/icons-vue'
import { registerUser } from '../auth/auth'

const router = useRouter()

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)

function handleRegister() {
  if (!name.value.trim() || !email.value.trim() || !password.value || !confirmPassword.value) {
    ElMessage.warning('Please complete all fields')
    return
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    ElMessage.warning('Please enter a valid email')
    return
  }

  if (password.value.length < 6) {
    ElMessage.warning('Password must be at least 6 characters')
    return
  }

  if (password.value !== confirmPassword.value) {
    ElMessage.error('Passwords do not match')
    return
  }

  loading.value = true

  const result = registerUser({
    name: name.value,
    email: email.value,
    password: password.value
  })

  loading.value = false

  if (!result.success) {
    ElMessage.error(result.message)
    return
  }

  ElMessage.success('Account created successfully')
  router.push('/login')
}
</script>
