<template>
  <aside class="w-64 min-h-screen bg-slate-900 text-white p-5 flex flex-col">
    <div class="flex items-center gap-3 mb-8">
      <h1 class="text-2xl font-bold text-blue-400">
        L>S>N
      </h1>
    </div>
    <nav class="space-y-2 flex-1">
      <button
        v-for="menu in menus"
        :key="menu.name"
        @click="$emit('changePage', menu.name)"
        class="w-full flex items-center gap-3 text-left p-3 rounded-lg hover:bg-slate-700 transition duration-200"
        :class="activePage === menu.name
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30'
          : 'text-slate-300'">
        <el-icon :size="19">
          <component :is="menu.icon" />
        </el-icon>
        <span class="font-medium">{{ menu.name }}</span>
      </button>
    </nav>
    <div class="mt-6 pt-5 border-t border-slate-700">
      <p class="text-xs text-slate-500 text-center">
      Management System
      </p>
      <p class="text-xs text-slate-600 text-center mt-1">
        Version 1.0.0
      </p>
    </div>
  </aside>
</template>
<script setup>
import {
  Monitor,
  DataBoard,
  User,
  UserFilled,
  CollectionTag,
  Operation,
  Goods,
  ShoppingCart,
  Tickets,
  Shop,
  ShoppingBag,
  Wallet,
  Setting,
} from '@element-plus/icons-vue'
defineProps({
  activePage: String
})
defineEmits(['changePage'])
const menus = [
  { name: 'Dashboard', icon: DataBoard },
  { name: 'Employees', icon: User },
  { name: 'Customers', icon: UserFilled },
  { name: 'Categories', icon: CollectionTag },
  { name: 'Units', icon: Operation },
  { name: 'Items', icon: Goods },
  { name: 'Sales', icon: ShoppingCart },
  { name: 'Receipts', icon: Tickets },
  { name: 'Vendors', icon: Shop },
  { name: 'Purchases', icon: ShoppingBag },
  { name: 'Payments', icon: Wallet },
  { name: 'Settings', icon: Setting }
]
</script>
