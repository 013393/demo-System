<template>
  <div class="space-y-7 pb-8">
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <p class="text-slate-500 mt-1">
          Welcome back! Here's what's happening with your business.
        </p>
      </div>
      <div class="flex items-center gap-3">
        <div class="hidden sm:block text-right">
          <p class="text-sm font-semibold text-slate-700">
            {{ currentDate }}
          </p>
          <p class="text-xs text-slate-400">Today's overview</p>
        </div>
        <el-button type="primary" size="large" @click="refreshDashboard">
          <el-icon class="mr-1"><Refresh /></el-icon>
          Refresh
        </el-button>
      </div>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mx-2">
      <div
        v-for="card in mainCards"
        :key="card.title"
        class="group bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500">
              {{ card.title }}
            </p>
            <h2 class="text-2xl font-bold text-slate-800 mt-3">
              {{ card.value }}
            </h2>
          </div>
          <div
            class="w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110"
            :class="card.color">
            <el-icon :size="26" :class="card.iconColor">
              <component :is="card.icon" />
            </el-icon>
          </div>
        </div>
        <div class="flex items-center gap-2 mt-5 pt-4 border-t border-slate-100">
          <el-icon :size="14" class="text-green-500">
            <CircleCheck />
          </el-icon>
          <p class="text-xs text-slate-400">
            {{ card.description }}
          </p>
        </div>
      </div>
    </div>
    <div>
      <div class="mb-4">
        <h2 class="text-lg font-bold text-slate-800">
          Financial Overview
        </h2>
        <p class="text-sm text-slate-500">
          Overview of business income, expenses and outstanding balances
        </p>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mx-2">
        <div class="relative overflow-hidden bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl p-5 text-white shadow-sm hover:shadow-lg transition-all">
          <div class="absolute -right-5 -top-5 w-28 h-28 rounded-full bg-white/10"></div>
          <div class="relative flex items-center justify-between">
            <div>
              <p class="text-sm text-green-50 font-medium">
                Total Received
              </p>
              <h2 class="text-2xl font-bold mt-3">
                {{ formatMoney(totalReceived) }}
              </h2>
              <p class="text-xs text-green-50 mt-4">
                Money collected from customers
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <el-icon :size="25"><Wallet /></el-icon>
            </div>
          </div>
        </div>
        <div class="relative overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-5 text-white shadow-sm hover:shadow-lg transition-all">
          <div class="absolute -right-5 -top-5 w-28 h-28 rounded-full bg-white/10"></div>
          <div class="relative flex items-center justify-between">
            <div>
              <p class="text-sm text-blue-50 font-medium">
                Total Paid
              </p>
              <h2 class="text-2xl font-bold mt-3">
                {{ formatMoney(totalPaid) }}
              </h2>
              <p class="text-xs text-blue-50 mt-4">
                Money paid to vendors
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <el-icon :size="25"><Money /></el-icon>
            </div>
          </div>
        </div>
        <div class="relative overflow-hidden bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl p-5 text-white shadow-sm hover:shadow-lg transition-all">
          <div class="absolute -right-5 -top-5 w-28 h-28 rounded-full bg-white/10"></div>
          <div class="relative flex items-center justify-between">
            <div>
              <p class="text-sm text-orange-50 font-medium">
                Receipt Discount
              </p>
              <h2 class="text-2xl font-bold mt-3">
                {{ formatMoney(totalReceiptDiscount) }}
              </h2>
              <p class="text-xs text-orange-50 mt-4">
                Discounts recorded on receipts
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <el-icon :size="25"><Discount /></el-icon>
            </div>
          </div>
        </div>
        <div class="relative overflow-hidden bg-gradient-to-br from-purple-500 to-violet-600 rounded-2xl p-5 text-white shadow-sm hover:shadow-lg transition-all">
          <div class="absolute -right-5 -top-5 w-28 h-28 rounded-full bg-white/10"></div>
          <div class="relative flex items-center justify-between">
            <div>
              <p class="text-sm text-purple-50 font-medium">
                Payment Discount
              </p>
              <h2 class="text-2xl font-bold mt-3">
                {{ formatMoney(totalPaymentDiscount) }}
              </h2>
              <p class="text-xs text-purple-50 mt-4">
                Discounts from vendor payments
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <el-icon :size="25"><Discount /></el-icon>
            </div>
          </div>
        </div>
        <div class="relative overflow-hidden bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-5 text-white shadow-sm hover:shadow-lg transition-all">
          <div class="absolute -right-5 -top-5 w-28 h-28 rounded-full bg-white/10"></div>
          <div class="relative flex items-center justify-between">
            <div>
              <p class="text-sm text-amber-50 font-medium">
                Total Receivable
              </p>
              <h2 class="text-2xl font-bold mt-3">
                {{ formatMoney(totalReceivable) }}
              </h2>
              <p class="text-xs text-amber-50 mt-4">
                Outstanding customer balances
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <el-icon :size="25"><User /></el-icon>
            </div>
          </div>
        </div>
        <div class="relative overflow-hidden bg-gradient-to-br from-rose-500 to-red-600 rounded-2xl p-5 text-white shadow-sm hover:shadow-lg transition-all">
          <div class="absolute -right-5 -top-5 w-28 h-28 rounded-full bg-white/10"></div>
          <div class="relative flex items-center justify-between">
            <div>
              <p class="text-sm text-rose-50 font-medium">
                Total Payable
              </p>
              <h2 class="text-2xl font-bold mt-3">
                {{ formatMoney(totalPayable) }}
              </h2>
              <p class="text-xs text-rose-50 mt-4">
                Outstanding vendor balances
              </p>
            </div>
            <div class="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <el-icon :size="25"><Money /></el-icon>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mx-2">
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-all">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500">
              Active Employees
            </p>
            <h2 class="text-3xl font-bold text-green-600 mt-2">
              {{ activeEmployees }}
            </h2>
            <p class="text-xs text-slate-400 mt-2">
              Currently active employees
            </p>
          </div>
          <div class="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center">
            <el-icon :size="27" class="text-green-600">
              <CircleCheck />
            </el-icon>
          </div>
        </div>
        <div class="mt-4 h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            class="h-full rounded-full bg-green-500 transition-all"
            :style="{ width: employeeActivePercent + '%' }">
          </div>
        </div>
        <p class="text-xs text-slate-400 mt-2">
          {{ employeeActivePercent.toFixed(1) }}% of all employees
        </p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-all">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500">
              Inactive Employees
            </p>
            <h2 class="text-3xl font-bold text-red-500 mt-2">
              {{ inactiveEmployees }}
            </h2>
            <p class="text-xs text-slate-400 mt-2">
              Currently inactive employees
            </p>
          </div>
          <div class="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center">
            <el-icon :size="27" class="text-red-500">
              <CircleClose />
            </el-icon>
          </div>
        </div>
        <div class="mt-4 h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            class="h-full rounded-full bg-red-400 transition-all"
            :style="{ width: employeeInactivePercent + '%' }"
          ></div>
        </div>
        <p class="text-xs text-slate-400 mt-2">
          {{ employeeInactivePercent.toFixed(1) }}% of all employees
        </p>
      </div>
    </div>
    <div class="grid grid-cols-1 xl:grid-cols-2 gap-6 mx-2">
      <el-card shadow="never" class="!rounded-2xl !border-slate-100">
        <template #header>
          <div class="flex justify-between items-center">
            <div>
              <h3 class="font-bold text-slate-800 flex items-center gap-2">
                <el-icon class="text-blue-600"><User /></el-icon>
                Recent Employees
              </h3>
              <p class="text-xs text-slate-400 mt-1">
                Latest registered employees
              </p>
            </div>
            <el-tag type="primary" effect="light">
              {{ employees.length }} Total
            </el-tag>
          </div>
        </template>
        <el-table :data="recentEmployees" stripe>
          <el-table-column prop="_id" label="ID" width="75" />
          <el-table-column prop="name" label="Employee" min-width="130" />
          <el-table-column label="Telephone" min-width="120">
            <template #default="scope">
              {{ scope.row.telephone || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="Status" width="105">
            <template #default="scope">
              <el-tag
                :type="scope.row.status === 'Active' ? 'success' : 'danger'"
                effect="light"
                round>
                {{ scope.row.status || '-' }}
              </el-tag>
            </template>
          </el-table-column>
          <template #empty>
            <el-empty description="No employees found" />
          </template>
        </el-table>
      </el-card>
      <el-card shadow="never" class="!rounded-2xl !border-slate-100">
        <template #header>
          <div class="flex justify-between items-center">
            <div>
              <h3 class="font-bold text-slate-800 flex items-center gap-2">
                <el-icon class="text-green-600"><ShoppingCart /></el-icon>
                Recent Sales
              </h3>
              <p class="text-xs text-slate-400 mt-1">
                Latest sales transactions
              </p>
            </div>
            <el-tag type="success" effect="light">
              {{ salesData.length }} Total
            </el-tag>
          </div>
        </template>
        <el-table :data="recentSales" stripe>
          <el-table-column prop="customer" label="Customer" min-width="120" />
          <el-table-column prop="date" label="Date" min-width="110" />
          <el-table-column label="Total" min-width="120">
            <template #default="scope">
              <span class="font-semibold text-slate-700">
                {{ formatMoney(scope.row.total) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="Status" width="100">
            <template #default="scope">
              <el-tag
                :type="scope.row.status === 'Closed' ? 'success' : 'warning'"
                effect="light">
                {{ scope.row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <template #empty>
            <el-empty description="No sales found" />
          </template>
        </el-table>
      </el-card>
    </div>
    <el-card shadow="never" class="!rounded-2xl !border-slate-100 mx-2">
      <template #header>
        <div class="flex justify-between items-center">
          <div>
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <el-icon class="text-purple-600"><ShoppingCart /></el-icon>
              Recent Purchases
            </h3>
            <p class="text-xs text-slate-400 mt-1">
              Latest purchase transactions
            </p>
          </div>
          <el-tag type="warning" effect="light">
            {{ purchases.length }} Purchases
          </el-tag>
        </div>
      </template>
      <el-table :data="recentPurchases" stripe>
        <el-table-column prop="refNo" label="Purchase ID" min-width="130" />
        <el-table-column label="Date" min-width="120">
          <template #default="scope">
            {{ formatDate(scope.row.tranDate) }}
          </template>
        </el-table-column>
        <el-table-column label="Vendor" min-width="140">
          <template #default="scope">
            {{ getVendorName(scope.row.vendorId) }}
          </template>
        </el-table-column>
        <el-table-column label="Employee" min-width="140">
          <template #default="scope">
            {{ getEmployeeName(scope.row.employeeId) }}
          </template>
        </el-table-column>
        <el-table-column label="Total" min-width="130" align="right">
          <template #default="scope">
            <span class="font-semibold text-slate-700">
              {{ formatMoney(scope.row.total) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="Paid" min-width="120" align="right">
          <template #default="scope">
            <span class="font-semibold text-green-600">
              {{ formatMoney(scope.row.totalPaid) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="Balance" min-width="120" align="right">
          <template #default="scope">
            <span class="font-semibold text-red-500">
              {{ formatMoney(getPurchaseBalance(scope.row)) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="Status" width="105">
          <template #default="scope">
            <el-tag
              :type="getStatusType(scope.row.status)"
              effect="light">
              {{ scope.row.status || 'Open' }}
            </el-tag>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="No purchases found" />
        </template>
      </el-table>
    </el-card>
    <el-card shadow="never" class="!rounded-2xl !border-slate-100 mx-2">
      <template #header>
        <div class="flex justify-between items-center">
          <div>
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <el-icon class="text-blue-600"><Tickets /></el-icon>
              Recent Receipts
            </h3>
            <p class="text-xs text-slate-400 mt-1">
              Manually created receipts
            </p>
          </div>
          <el-tag type="info" effect="light">
            {{ totalReceipts }} Receipts
          </el-tag>
        </div>
      </template>
      <el-table :data="recentReceipts" stripe>
        <el-table-column prop="_id" label="Receipt ID" min-width="120" />
        <el-table-column label="Date" min-width="120">
          <template #default="scope">
            {{ formatDate(scope.row.tranDate) }}
          </template>
        </el-table-column>
        <el-table-column label="Customer" min-width="140">
          <template #default="scope">
            {{ scope.row.customerName || getCustomerName(scope.row.customerId) }}
          </template>
        </el-table-column>
        <el-table-column label="Employee" min-width="140">
          <template #default="scope">
            {{ scope.row.employeeName || getEmployeeName(scope.row.employeeId) }}
          </template>
        </el-table-column>
        <el-table-column prop="saleId" label="Sale ID" min-width="120" />
        <el-table-column label="Receive" min-width="120" align="right">
          <template #default="scope">
            <span class="font-semibold text-green-600">
              {{ formatMoney(scope.row.receive) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="Discount" min-width="110" align="right">
          <template #default="scope">
            {{ formatMoney(scope.row.discount) }}
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="No receipts found" />
        </template>
      </el-table>
    </el-card>
    <el-card shadow="never" class="!rounded-2xl !border-slate-100 mx-2">
      <template #header>
        <div class="flex justify-between items-center">
          <div>
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <el-icon class="text-emerald-600"><Wallet /></el-icon>
              Recent Customer Payments
            </h3>
            <p class="text-xs text-slate-400 mt-1">
              Actual payments received from customers
            </p>
          </div>
          <el-tag type="success" effect="light">
            {{ customerPayments.length }} Payments
          </el-tag>
        </div>
      </template>
      <el-table :data="recentCustomerPayments" stripe>
        <el-table-column prop="_id" label="Payment ID" min-width="110" />
        <el-table-column label="Date" min-width="120">
          <template #default="scope">
            {{ formatDate(scope.row.paymentDate) }}
          </template>
        </el-table-column>
        <el-table-column label="Customer" min-width="140">
          <template #default="scope">
            {{ getCustomerName(scope.row.customerId) }}
          </template>
        </el-table-column>
        <el-table-column prop="saleId" label="Sale ID" min-width="120" />
        <el-table-column label="Employee" min-width="140">
          <template #default="scope">
            {{ getEmployeeName(scope.row.employeeId) }}
          </template>
        </el-table-column>
        <el-table-column label="Amount" min-width="130" align="right">
          <template #default="scope">
            <span class="font-semibold text-green-600">
              {{ formatMoney(scope.row.amount) }}
            </span>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="No customer payments found" />
        </template>
      </el-table>
    </el-card>
    <el-card shadow="never" class="!rounded-2xl !border-slate-100 mx-2">
      <template #header>
        <div class="flex justify-between items-center">
          <div>
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <el-icon class="text-green-600"><Wallet /></el-icon>
              Recent Vendor Payments
            </h3>
            <p class="text-xs text-slate-400 mt-1">
              Latest payments to vendors
            </p>
          </div>
          <el-tag type="success" effect="light">
            {{ totalPayments }} Payments
          </el-tag>
        </div>
      </template>
      <el-table :data="recentPayments" stripe>
        <el-table-column prop="_id" label="Payment ID" min-width="120" />
        <el-table-column label="Date" min-width="120">
          <template #default="scope">
            {{ formatDate(scope.row.tranDate) }}
          </template>
        </el-table-column>
        <el-table-column label="Vendor" min-width="130">
          <template #default="scope">
            {{ getVendorName(scope.row.vendorId) }}
          </template>
        </el-table-column>
        <el-table-column label="Employee" min-width="130">
          <template #default="scope">
            {{ getEmployeeName(scope.row.employeeId) }}
          </template>
        </el-table-column>
        <el-table-column prop="purchaseId" label="Purchase ID" min-width="120" />
        <el-table-column label="Paid" min-width="120" align="right">
          <template #default="scope">
            <span class="font-semibold text-green-600">
              {{ formatMoney(scope.row.paid) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="Discount" min-width="110" align="right">
          <template #default="scope">
            {{ formatMoney(scope.row.discount) }}
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="No vendor payments found" />
        </template>
      </el-table>
    </el-card>
  </div>
</template>
<script setup>
import {
  ref,
  computed,
  onMounted,
  onUnmounted
} from 'vue'
import {
  Refresh,
  CircleCheck,
  CircleClose,
  User,
  ShoppingCart,
  Tickets,
  UserFilled,
  Goods,
  Wallet,
  Discount,
  Money
} from '@element-plus/icons-vue'
const employees = ref([])
const customers = ref([])
const items = ref([])
const salesData = ref([])
const receipts = ref([])
const payments = ref([])
const vendors = ref([])
const purchases = ref([])
const customerPayments = ref([])
const currentDate = computed(() =>
  new Date().toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
)
function loadStorage(key) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const data = JSON.parse(raw)
    if (Array.isArray(data)) return data
    if (Array.isArray(data?.items)) return data.items
    if (Array.isArray(data?.data)) return data.data
    return []
  } catch {
    return []
  }
}
function toNumber(value) {
  const amount = Number(
    String(value ?? 0).replace(/[,$៛\s]/g, '')
  )
  return Number.isFinite(amount) ? amount : 0
}
function formatMoney(value) {
  return `${toNumber(value).toLocaleString('en-US', {
    maximumFractionDigits: 0
  })} ៛`
}
function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return String(value)
  }
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}
function getId(item) {
  return String(
    item?._id ??
    item?.id ??
    item?.itemId ??
    ''
  )
}
const totalEmployees = computed(() =>
  employees.value.length
)
const activeEmployees = computed(() =>
  employees.value.filter(
    employee => employee.status === 'Active'
  ).length
)
const inactiveEmployees = computed(() =>
  employees.value.filter(
    employee => employee.status === 'Inactive'
  ).length
)
const recentEmployees = computed(() =>
  [...employees.value].slice(-5).reverse()
)
const employeeActivePercent = computed(() =>
  totalEmployees.value
    ? activeEmployees.value / totalEmployees.value * 100
    : 0
)
const employeeInactivePercent = computed(() =>
  totalEmployees.value
    ? inactiveEmployees.value / totalEmployees.value * 100
    : 0
)
const totalSales = computed(() =>
  salesData.value.reduce((sum, sale) => {
    return sum + toNumber(sale.total ?? sale.grandTotal)
  }, 0)
)
const totalPurchases = computed(() =>
  purchases.value.length
)
const totalPurchaseAmount = computed(() =>
  purchases.value.reduce(
    (sum, purchase) => sum + toNumber(purchase.total),
    0
  )
)
const totalReceipts = computed(() =>
  receipts.value.length
)
const totalReceived = computed(() =>
  customerPayments.value.reduce(
    (sum, payment) => sum + toNumber(payment.amount),
    0
  )
)
const totalReceiptDiscount = computed(() =>
  receipts.value.reduce(
    (sum, receipt) => sum + toNumber(receipt.discount),
    0
  )
)
const recentReceipts = computed(() =>
  [...receipts.value].slice(-5).reverse()
)
const totalPayments = computed(() =>
  payments.value.length
)
const totalPaid = computed(() =>
  payments.value.reduce(
    (sum, payment) => sum + toNumber(payment.paid),
    0
  )
)
const totalPaymentDiscount = computed(() =>
  payments.value.reduce(
    (sum, payment) => sum + toNumber(payment.discount),
    0
  )
)
const recentPayments = computed(() =>
  [...payments.value].slice(-5).reverse()
)
const totalReceivable = computed(() =>
  salesData.value.reduce((sum, sale) => {
    const total = toNumber(sale.total ?? sale.grandTotal)
    const received = toNumber(sale.totalReceived)
    return sum + Math.max(0, total - received)
  }, 0)
)
const totalPayable = computed(() =>
  purchases.value.reduce((sum, purchase) => {
    const total = toNumber(purchase.total)
    const paid = toNumber(purchase.totalPaid)
    return sum + Math.max(0, total - paid)
  }, 0)
)
const recentSales = computed(() =>
  [...salesData.value]
    .slice(-5)
    .reverse()
    .map(sale => ({
      ...sale,
      customer: sale.customer || sale.customerName || getCustomerName(sale.customerId),
      date: formatDate(sale.date || sale.tranDate),
      total: sale.total ?? sale.grandTotal ?? 0,
      status: sale.status || 'Open'
    }))
)
const recentPurchases = computed(() =>
  [...purchases.value]
    .slice(-5)
    .reverse()
)
const recentCustomerPayments = computed(() =>
  [...customerPayments.value]
    .slice(-5)
    .reverse()
)
const mainCards = computed(() => [
  {
    title: 'Total Employees',
    value: totalEmployees.value,
    icon: User,
    color: 'bg-blue-50',
    iconColor: 'text-blue-600',
    description: 'All registered employees'
  },
  {
    title: 'Total Customers',
    value: customers.value.length,
    icon: UserFilled,
    color: 'bg-green-50',
    iconColor: 'text-green-600',
    description: 'All registered customers'
  },
  {
    title: 'Total Items',
    value: items.value.length,
    icon: Goods,
    color: 'bg-orange-50',
    iconColor: 'text-orange-600',
    description: 'Products and services'
  },
  {
    title: 'Total Sales',
    value: formatMoney(totalSales.value),
    icon: ShoppingCart,
    color: 'bg-purple-50',
    iconColor: 'text-purple-600',
    description: 'Total sales amount'
  },
  {
    title: 'Total Purchases',
    value: totalPurchases.value,
    icon: Tickets,
    color: 'bg-amber-50',
    iconColor: 'text-amber-600',
    description: 'All purchase transactions'
  },
  {
    title: 'Purchase Amount',
    value: formatMoney(totalPurchaseAmount.value),
    icon: Money,
    color: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
    description: 'Total purchase amount'
  }
])
function getCustomerName(id) {
  const customer = customers.value.find(
    item => getId(item) === String(id)
  )
  return customer?.name || id || '-'
}
function getVendorName(id) {
  const vendor = vendors.value.find(
    item => getId(item) === String(id)
  )
  return vendor?.name || id || '-'
}
function getEmployeeName(id) {
  const employee = employees.value.find(
    item => getId(item) === String(id)
  )
  return employee?.name || id || '-'
}
function getPurchaseBalance(purchase) {
  return Math.max(
    0,
    toNumber(purchase.total) - toNumber(purchase.totalPaid)
  )
}
function getStatusType(status) {
  if (status === 'Closed') return 'success'
  if (status === 'Partial') return 'warning'
  return 'info'
}
function loadDashboardData() {
  employees.value = loadStorage('employees')
  customers.value = loadStorage('customers')
  items.value = loadStorage('items')
  salesData.value = loadStorage('sales')
  receipts.value = loadStorage('receipts')
  payments.value = loadStorage('payments')
  vendors.value = loadStorage('vendors')
  purchases.value = loadStorage('purchases')
  customerPayments.value = loadStorage('customerPayments')
}
function refreshDashboard() {
  loadDashboardData()
}
const customEvents = [
  'employees-updated',
  'customers-updated',
  'items-updated',
  'sales-updated',
  'receipts-updated',
  'payments-updated',
  'vendors-updated',
  'purchases-updated',
  'customer-payments-updated'
]
const storageKeys = [
  'employees',
  'customers',
  'items',
  'sales',
  'receipts',
  'payments',
  'vendors',
  'purchases',
  'customerPayments'
]
function handleStorageChange(event) {
  if (!event.key || storageKeys.includes(event.key)) {
    loadDashboardData()
  }
}
onMounted(() => {
  loadDashboardData()
  window.addEventListener('storage', handleStorageChange)
  customEvents.forEach(event => {
    window.addEventListener(event, loadDashboardData)
  })
})
onUnmounted(() => {
  window.removeEventListener('storage', handleStorageChange)
  customEvents.forEach(event => {
    window.removeEventListener(event, loadDashboardData)
  })
})
</script>
<style scoped>
:deep(.el-card__header) {
  padding: 18px 20px;
  border-bottom: 1px solid white;
}
:deep(.el-card__body) {
  padding: 0;
}
:deep(.el-table th.el-table__cell) {
  background-color: #f8fafc;
  color: #64748b;
  font-weight: 600;
}
:deep(.el-table td.el-table__cell) {
  padding-top: 13px;
  padding-bottom: 13px;
}
:deep(.el-table tr:hover > td.el-table__cell) {
  background-color: #f8fafc;
}
</style>