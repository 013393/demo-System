<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-10">
    <div class="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl"></div>
    <div class="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl"></div>
    <div class="relative grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl lg:grid-cols-2">

      <div class="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 p-12 text-white lg:flex">
        <div class="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[40px] border-white/10"></div>
        <div class="absolute -bottom-24 -left-20 h-80 w-80 rounded-full border-[45px] border-white/10"></div>

        <div class="relative z-10 flex items-center gap-3">
          <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
            <el-icon :size="28"><Monitor /></el-icon>
          </div>
          <span class="text-xl font-bold tracking-wide">SALE MINI</span>
        </div>

        <div class="relative z-10">
          <h2 class="text-4xl font-bold leading-tight">
            Welcome Back!
          </h2>
          <p class="mt-5 max-w-sm text-base leading-7 text-blue-100">
            Manage your sales, inventory, customers and business operations in one simple place.
          </p>

          <div class="mt-10 space-y-5">
            <div class="flex items-center gap-3">
              <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                <el-icon><CircleCheck /></el-icon>
              </div>
              <span class="text-sm text-blue-50">Easy sales management</span>
            </div>

            <div class="flex items-center gap-3">
              <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                <el-icon><CircleCheck /></el-icon>
              </div>
              <span class="text-sm text-blue-50">Track your inventory</span>
            </div>

            <div class="flex items-center gap-3">
              <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                <el-icon><CircleCheck /></el-icon>
              </div>
              <span class="text-sm text-blue-50">Manage your business easily</span>
            </div>
          </div>
        </div>

        <p class="relative z-10 text-xs text-blue-200">
          © 2026 SALE MINI. All rights reserved.
        </p>
      </div>

      <div class="flex items-center justify-center p-7 sm:p-12">
        <div class="w-full max-w-md">

          <div class="mb-9 text-center lg:text-left">
            <div class="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200 lg:mx-0">
              <el-icon :size="32"><Monitor /></el-icon>
            </div>

            <h1 class="text-3xl font-bold tracking-tight text-slate-800">
              Sign in
            </h1>

            <p class="mt-2 text-sm text-slate-500">
              Welcome back! Please enter your details.
            </p>
          </div>

          <el-form @submit.prevent="handleLogin" label-position="top">
            <el-form-item label="Email">
              <el-input
                v-model="email"
                type="email"
                size="large"
                placeholder="Enter your email"
                autocomplete="email"
                class="login-input"
              >
                <template #prefix>
                  <el-icon class="text-slate-400"><Message /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item label="Password">
              <el-input
                v-model="password"
                type="password"
                size="large"
                placeholder="Enter your password"
                show-password
                autocomplete="current-password"
                @keyup.enter="handleLogin"
              >
                <template #prefix>
                  <el-icon class="text-slate-400"><Lock /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-button
              native-type="submit"
              type="primary"
              size="large"
              class="mt-3 !h-12 !w-full !rounded-xl !bg-blue-600 !text-sm !font-semibold shadow-lg shadow-blue-200 transition-all hover:!bg-blue-700 hover:shadow-xl"
              :loading="loading"
            >
              <span>Sign in to your account</span>
              <el-icon class="ml-2"><ArrowRight /></el-icon>
            </el-button>
          </el-form>

          <div class="my-7 flex items-center gap-4">
            <div class="h-px flex-1 bg-slate-200"></div>
            <span class="text-xs text-slate-400">WELCOME TO SALE MINI</span>
            <div class="h-px flex-1 bg-slate-200"></div>
          </div>

          <p class="text-center text-sm text-slate-500">
            Don't have an account?
            <RouterLink
              to="/register"
              class="ml-1 font-semibold text-blue-600 transition hover:text-blue-700 hover:underline"
            >
              Create account
            </RouterLink>
          </p>

          <p class="mt-8 text-center text-xs text-slate-400">
            Secure access to your business dashboard
          </p>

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
  Message,
  Lock,
  CircleCheck,
  ArrowRight
} from '@element-plus/icons-vue'
import { loginUser } from '../auth/auth'

const router = useRouter()

const email = ref('')
const password = ref('')
const loading = ref(false)

function handleLogin() {
  if (!email.value.trim() || !password.value) {
    ElMessage.warning('Please enter email and password')
    return
  }

  loading.value = true

  const result = loginUser(email.value, password.value)

  if (!result.success) {
    ElMessage.error(result.message)
    loading.value = false
    return
  }

  ElMessage.success('Login successful')
  router.push('/dashboard')
}
</script>
