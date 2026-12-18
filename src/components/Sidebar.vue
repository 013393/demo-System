<template>
  <aside class="w-64 min-h-screen bg-slate-900 text-white p-4">
    <h2 class="text-2xl font-bold mb-8">
      L>S>N
    </h2>

    <nav class="space-y-2">
      <RouterLink
        v-for="menu in menus"
        :key="menu.name"
        :to="menu.path"
        class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors"
        :class="route.path === menu.path
          ? 'bg-blue-600 text-white'
          : 'text-slate-300 hover:bg-slate-800 hover:text-white'"
      >
        <component :is="menu.icon" class="w-5 h-5" />
        <span>{{ menu.name }}</span>
      </RouterLink>
    </nav>
  </aside>
</template>
<script setup>
import { useRoute, RouterLink } from 'vue-router'
import {
  LayoutDashboard,
  Users,
  UserRound,
  Tags,
  Ruler,
  Package,
  ShoppingCart,
  ShoppingBag,
  Receipt,
  Truck,
  CreditCard,
  Settings
} from 'lucide-vue-next'

const route = useRoute()

const menus = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Employees', path: '/employees', icon: Users },
  { name: 'Customers', path: '/customers', icon: UserRound },
  { name: 'Categories', path: '/categories', icon: Tags },
  { name: 'Units', path: '/units', icon: Ruler },
  { name: 'Items', path: '/items', icon: Package },
  { name: 'Sales', path: '/sales', icon: ShoppingCart },
  { name: 'Receipts', path: '/receipts', icon: Receipt },
  { name: 'Purchases', path: '/purchases', icon: ShoppingBag },
  { name: 'Vendors', path: '/vendors', icon: Truck },
  { name: 'Payments', path: '/payments', icon: CreditCard },
  { name: 'Settings', path: '/settings', icon: Settings },
  
]
</script>
