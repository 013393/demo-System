<template>
  <div v-if="route.meta.requiresAuth" class="flex h-screen w-full overflow-hidden bg-slate-100">
    <Sidebar />
    <div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      <Navbar :title="pageTitle" />

      <main class="flex min-h-0 min-w-0 flex-1 overflow-hidden p-1">
        <div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">
          <RouterView />
        </div>
      </main>
    </div>
  </div>
  <RouterView v-else />
</template>
<script setup>
import { computed } from 'vue'
import { useRoute, RouterView } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import Navbar from './components/Navbar.vue'
const route = useRoute()
const pageTitle = computed(() => route.name?.toString() || 'Dashboard')
</script>
