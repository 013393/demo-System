import { createRouter, createWebHistory } from 'vue-router'
import Branches from '../views/Branches.vue'

const routes = [
  {
    path: '/branches',
    name: 'Branches',
    component: Branches
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router