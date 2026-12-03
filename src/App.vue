<template>
  <div class="flex min-h-screen bg-slate-100">
    <Sidebar
      :activePage="activePage"
      @changePage="changePage" />
    <div class="flex-1 min-w-0">
      <Navbar :title="activePage" />
      <main class="p-5">
        <Dashboard
        v-if="activePage === 'Dashboard'"/>
        <Employees
          v-else-if="activePage === 'Employees'" />
        <Customers
          v-else-if="activePage === 'Customers'" />
        <Categories
          v-else-if="activePage === 'Categories'"/>
        <Units
          v-else-if="activePage === 'Units'"/>
        <Items
          v-else-if="activePage === 'Items'" />
        <Receipts
          v-else-if="activePage === 'Receipts'"/>
        <Vendors
          v-else-if="activePage === 'Vendors'"/>
          <Payment
          v-else-if="activePage === 'Payments'"/>
          <Settings v-else-if="activePage === 'Settings'"/>
        <div
          v-else
          class="bg-white p-10 rounded-xl shadow-sm text-center">
          <h2 class="text-xl font-bold text-slate-800">
            {{ activePage }} Management
          </h2>
          <p class="text-gray-500 mt-2">
            This page is under development.
          </p>
        </div>
      </main>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
import Sidebar from './components/Sidebar.vue'
import Navbar from './components/Navbar.vue'
import Dashboard from './views/Dashboard.vue'
import Employees from './views/Employees.vue'
import Customers from './views/Customers.vue'
import Categories from './views/Categories.vue'
import Units from './views/Units.vue'
import Items from './views/Items.vue'
import Receipts from './views/Receipts.vue'
import Payment from './views/Payment.vue'
import Settings from './views/Settings.vue'
import Vendors from './views/Vendors.vue'
const activePage = ref('Dashboard')
function changePage(page) {
  activePage.value = page
}
</script>
