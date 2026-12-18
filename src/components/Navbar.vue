
<template>
  <header class="h-16 w-full shrink-0 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 shadow-sm">
    <div class="flex items-center gap-3 min-w-0">
      <div class="w-10 h-10 shrink-0 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm">
        <el-icon :size="22" color="white">
          <Monitor />
        </el-icon>
      </div>

      <div class="min-w-0">
        <h2 class="text-lg md:text-xl font-bold text-slate-800 truncate">
          {{ title }}
        </h2>

        <p class="text-xs text-slate-500">
          Management System
        </p>
      </div>
    </div>

    <div class="flex items-center gap-3">
      <el-dropdown trigger="click" placement="bottom-end">
        <div class="flex items-center gap-3 cursor-pointer outline-none">
          <el-avatar :size="40" class="bg-blue-600">
            <el-icon :size="22" color="white">
              <UserFilled />
            </el-icon>
          </el-avatar>

          <div class="hidden sm:block">
            <p class="text-sm font-semibold text-slate-800">
              L>S>N
            </p>

            <p class="text-xs text-slate-500">
              Administrator
            </p>
          </div>

          <el-icon class="text-slate-500 hidden sm:block">
            <ArrowDown />
          </el-icon>
        </div>

        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item>
              <el-icon><User /></el-icon>
              Profile
            </el-dropdown-item>

            <el-dropdown-item>
              <el-icon><Setting /></el-icon>
              Settings
            </el-dropdown-item>

            <el-dropdown-item divided>
              <el-icon><SwitchButton /></el-icon>
              Logout
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<script setup>
import {
  Monitor,
  UserFilled,
  ArrowDown,
  User,
  Setting,
  SwitchButton
} from '@element-plus/icons-vue'

defineProps({
  title: {
    type: String,
    default: 'Dashboard'
  }
})
</script>
