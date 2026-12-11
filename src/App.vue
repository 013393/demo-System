<template>
  <div class="flex min-h-screen bg-slate-100">
    <Sidebar />

    <div class="flex-1 min-w-0">
      <Navbar :title="pageTitle" />

      <main class="p-5">
        <RouterView />
      </main>
    </div>
  </div>
</template>
<script setup>
import { computed } from 'vue'
import { useRoute, RouterView } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import Navbar from './components/Navbar.vue'
const route = useRoute()
const pageTitle = computed(() => {
  return route?.name?.toString() || 'Dashboard'
})
</script>
