
import { createRouter, createWebHistory } from 'vue-router'
import { currentUser } from '../auth/auth'

import Dashboard from '../views/Dashboard.vue'
import Employees from '../views/Employees.vue'
import Customers from '../views/Customers.vue'
import Categories from '../views/Categories.vue'
import Units from '../views/Units.vue'
import Items from '../views/Items.vue'
import Sales from '../views/Sales.vue'
import Receipts from '../views/Receipts.vue'
import Purchases from '../views/Purchases.vue'
import Vendors from '../views/Vendors.vue'
import Payment from '../views/Payment.vue'
import CustomerPayments from '../views/CustomerPayments.vue'
import Settings from '../views/Settings.vue'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { guestOnly: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { guestOnly: true }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/employees',
    name: 'Employees',
    component: Employees,
    meta: { requiresAuth: true }
  },
  {
    path: '/customers',
    name: 'Customers',
    component: Customers,
    meta: { requiresAuth: true }
  },
  {
    path: '/categories',
    name: 'Categories',
    component: Categories,
    meta: { requiresAuth: true }
  },
  {
    path: '/units',
    name: 'Units',
    component: Units,
    meta: { requiresAuth: true }
  },
  {
    path: '/items',
    name: 'Items',
    component: Items,
    meta: { requiresAuth: true }
  },
  {
    path: '/sales',
    name: 'Sales',
    component: Sales,
    meta: { requiresAuth: true }
  },
  {
    path: '/receipts',
    name: 'Receipts',
    component: Receipts,
    meta: { requiresAuth: true }
  },
  {
    path: '/purchases',
    name: 'Purchases',
    component: Purchases,
    meta: { requiresAuth: true }
  },
  {
    path: '/vendors',
    name: 'Vendors',
    component: Vendors,
    meta: { requiresAuth: true }
  },
  {
    path: '/payments',
    name: 'Payments',
    component: Payment,
    meta: { requiresAuth: true }
  },
  {
    path: '/customer-payments',
    name: 'CustomerPayments',
    component: CustomerPayments,
    meta: { requiresAuth: true }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: Settings,
    meta: { requiresAuth: true }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const isLoggedIn = !!currentUser.value

  if (to.meta.requiresAuth && !isLoggedIn) {
    return '/login'
  }

  if (to.meta.guestOnly && isLoggedIn) {
    return '/dashboard'
  }
})

export default router
