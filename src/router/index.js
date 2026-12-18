import { createRouter, createWebHistory } from 'vue-router'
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
import Settings from '../views/Settings.vue'


const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard
  },
  {
    path: '/employees',
    name: 'Employees',
    component: Employees
  },
  {
    path: '/customers',
    name: 'Customers',
    component: Customers
  },
  {
    path: '/categories',
    name: 'Categories',
    component: Categories
  },
  {
    path: '/units',
    name: 'Units',
    component: Units
  },
  {
    path: '/items',
    name: 'Items',
    component: Items
  },
  {
    path: '/sales',
    name: 'Sales',
    component: Sales
  },
  {
    path: '/receipts',
    name: 'Receipts',
    component: Receipts
  },
    {
  path: '/purchases',
  name:'purchaes',
  component: Purchases
},
  {
    path: '/vendors',
    name: 'Vendors',
    component: Vendors
  },
  {
    path: '/payments',
    name: 'Payments',
    component: Payment
  },
  {
    path: '/settings',
    name: 'Settings',
    component: Settings
  }

]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
