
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

      <div>
        <div
          class="flex items-center rounded-lg transition-colors"
          :class="route.path === '/settings' || isSettingsActive
            ? 'bg-blue-600 text-white'
            : 'text-slate-300 hover:bg-slate-800 hover:text-white'"
        >
          <RouterLink
            to="/settings"
            class="flex items-center gap-3 px-4 py-3 flex-1"
          >
            <Settings class="w-5 h-5" />
            <span>Settings</span>
          </RouterLink>

          <button
            @click="settingsOpen = !settingsOpen"
            class="px-3 py-3"
            aria-label="Toggle settings menu"
          >
            <ChevronDown
              class="w-4 h-4 transition-transform"
              :class="settingsOpen ? 'rotate-180' : ''"
            />
          </button>
        </div>

        <div
          v-if="settingsOpen"
          class="mt-2 ml-4 pl-4 border-l border-slate-700 space-y-1"
        >
          <RouterLink
            v-for="menu in settingsMenus"
            :key="menu.name"
            :to="menu.path"
            class="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-sm"
            :class="route.path === menu.path
              ? 'bg-blue-600 text-white'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'"
          >
            <component :is="menu.icon" class="w-4 h-4" />
            <span>{{ menu.name }}</span>
          </RouterLink>
        </div>
      </div>
    </nav>
  </aside>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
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
  Wallet,
  Settings,
  ChevronDown
} from 'lucide-vue-next'

const route = useRoute()

const settingsOpen = ref(false)

const menus = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Sales', path: '/sales', icon: ShoppingCart },
  { name: 'Purchases', path: '/purchases', icon: ShoppingBag },
  { name: 'Customers', path: '/customers', icon: UserRound },
  { name: 'Vendors', path: '/vendors', icon: Truck }
]

const settingsMenus = [
  { name: 'Employees', path: '/employees', icon: Users },
  { name: 'Items', path: '/items', icon: Package },
  { name: 'Categories', path: '/categories', icon: Tags },
  { name: 'Units', path: '/units', icon: Ruler },
  { name: 'Receipts', path: '/receipts', icon: Receipt },
  { name: 'Payments', path: '/payments', icon: CreditCard },
  { name: 'Customer Payments', path: '/customer-payments', icon: Wallet }
]

const isSettingsActive = computed(() =>
  settingsMenus.some(menu => route.path === menu.path)
)

watch(
  () => route.path,
  () => {
    if (isSettingsActive.value) {
      settingsOpen.value = true
    }
  },
  { immediate: true }
)
</script>
