<template>
  <header class="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
    <div class="flex items-center gap-3">
      <div class="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
        <el-icon :size="22" color="white">
          <Monitor />
        </el-icon>
      </div>

      <div>
        <h2 class="text-xl font-bold text-slate-800">
          {{ title }}
        </h2>
        <p class="text-xs text-slate-500">
         Management System
        </p>
      </div>
    </div>
    <div class="flex items-center gap-3">
      <el-avatar :size="40" class="bg-blue-600">
        <el-icon :size="22">
          <UserFilled />
        </el-icon>
      </el-avatar>
      <div>
        <p class="text-sm font-semibold text-slate-800">
          L>S>N
        </p>
      </div>
    </div>
  </header>
</template>
<script setup>
import {
  Monitor,
  UserFilled,
} from '@element-plus/icons-vue'
defineProps({
  title: {
    type: String,
    default: 'Dashboard'
  }
})
</script>
