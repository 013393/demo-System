<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Wallet, Plus, Search, CheckCircle, RefreshCw } from 'lucide-vue-next'

function today() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

function loadLocalData(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

function saveLocalData(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

const sales = ref([])
const customers = ref([])
const employees = ref([])
const customerPayments = ref([])
const search = ref('')
const showDialog = ref(false)
const selectedSale = ref(null)

const form = ref({
  saleId: '',
  amount: 0,
  paymentDate: today(),
  memo: ''
})

const errors = ref({})

function getId(item) {
  return String(item?._id ?? item?.id ?? '')
}

function getCustomerName(id) {
  const customer = customers.value.find(item => getId(item) === String(id))
  return customer?.name || customer?.customerName || 'Unknown'
}

function getEmployeeName(id) {
  const employee = employees.value.find(item => getId(item) === String(id))
  return employee?.name || employee?.employeeName || 'Unknown'
}

function getSaleNumber(sale) {
  return sale?.invoiceNo || sale?.saleNo || sale?._id || sale?.id || '-'
}

function getSaleReceived(sale) {
  return Number(sale?.totalReceived || 0)
}

function getSaleBalance(sale) {
  const total = Number(sale?.total || 0)
  return Math.max(0, total - getSaleReceived(sale))
}

function getSaleStatus(sale) {
  const balance = getSaleBalance(sale)
  const received = getSaleReceived(sale)

  if (balance <= 0) return 'Closed'
  if (received > 0) return 'Partial'
  return 'Open'
}

const outstandingSales = computed(() => {
  return sales.value.filter(sale => getSaleBalance(sale) > 0)
})

const totalOutstanding = computed(() => {
  return outstandingSales.value.reduce(
    (sum, sale) => sum + getSaleBalance(sale),
    0
  )
})

const totalReceived = computed(() => {
  return customerPayments.value.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  )
})

const filteredPayments = computed(() => {
  const keyword = search.value.toLowerCase().trim()

  if (!keyword) return customerPayments.value

  return customerPayments.value.filter(payment => {
    const customerName = getCustomerName(payment.customerId).toLowerCase()
    const saleNumber = String(payment.saleId || '').toLowerCase()
    const memo = String(payment.memo || '').toLowerCase()

    return (
      customerName.includes(keyword) ||
      saleNumber.includes(keyword) ||
      memo.includes(keyword)
    )
  })
})

function loadData() {
  sales.value = loadLocalData('sales')
  customers.value = loadLocalData('customers')
  employees.value = loadLocalData('employees')
  customerPayments.value = loadLocalData('customerPayments')
}

function getNextId(data) {
  const maxId = data.reduce((max, item) => {
    const id = Number(item._id || item.id || 0)
    return Number.isFinite(id) ? Math.max(max, id) : max
  }, 0)

  return maxId + 1
}

function createReceipt(payment) {
  const receipts = loadLocalData('receipts')

  const exists = receipts.some(receipt =>
    String(receipt.paymentId) === String(payment._id)
  )

  if (exists) return

  const customer = customers.value.find(
    item => getId(item) === String(payment.customerId)
  )

  const employee = employees.value.find(
    item => getId(item) === String(payment.employeeId)
  )

  const receipt = {
    _id: getNextId(receipts),
    paymentId: payment._id,
    saleId: payment.saleId,
    tranDate: payment.paymentDate,
    customerId: payment.customerId,
    customerName: customer?.name || customer?.customerName || '',
    employeeId: payment.employeeId,
    employeeName: employee?.name || employee?.employeeName || '',
    branchId: payment.branchId || '',
    receive: Number(payment.amount || 0),
    discount: 0,
    memo: payment.memo || ''
  }

  receipts.push(receipt)

  saveLocalData('receipts', receipts)

  window.dispatchEvent(new Event('receipts-updated'))
}

function formatMoney(value) {
  return new Intl.NumberFormat('en-US').format(Number(value || 0))
}

function formatDate(value) {
  if (!value) return '-'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '-'

  return date.toLocaleDateString('en-GB')
}

function openAddPayment(sale = null) {
  errors.value = {}
  selectedSale.value = sale

  form.value = {
    saleId: sale ? getId(sale) : '',
    amount: sale ? getSaleBalance(sale) : 0,
    paymentDate: today(),
    memo: ''
  }

  showDialog.value = true
}

function handleSaleChange() {
  errors.value = {}

  const sale = sales.value.find(
    item => getId(item) === String(form.value.saleId)
  )

  selectedSale.value = sale || null
  form.value.amount = sale ? getSaleBalance(sale) : 0
}

function closeDialog() {
  showDialog.value = false
  selectedSale.value = null
  errors.value = {}
}

function validateForm() {
  errors.value = {}

  if (!form.value.saleId) {
    errors.value.saleId = 'Please select a sale'
  }

  if (!form.value.paymentDate) {
    errors.value.paymentDate = 'Payment date is required'
  }

  const amount = Number(form.value.amount || 0)

  if (amount <= 0) {
    errors.value.amount = 'Amount must be greater than 0'
  }

  if (selectedSale.value && amount > getSaleBalance(selectedSale.value)) {
    errors.value.amount = 'Amount cannot exceed the outstanding balance'
  }

  return Object.keys(errors.value).length === 0
}

function savePayment() {
  if (!validateForm()) return

  const saleIndex = sales.value.findIndex(
    sale => getId(sale) === String(form.value.saleId)
  )

  if (saleIndex === -1) {
    ElMessage.error('Sale not found')
    return
  }

  const sale = sales.value[saleIndex]
  const amount = Number(form.value.amount)
  const currentBalance = getSaleBalance(sale)

  if (amount > currentBalance) {
    ElMessage.error('Payment amount exceeds outstanding balance')
    return
  }

  const now = new Date()
  const newReceived = getSaleReceived(sale) + amount
  const newBalance = Math.max(0, Number(sale.total || 0) - newReceived)

  let status = 'Open'

  if (newBalance <= 0) {
    status = 'Closed'
  } else if (newReceived > 0) {
    status = 'Partial'
  }

  const payment = {
    _id: getNextId(customerPayments.value),
    saleId: getId(sale),
    customerId: sale.customerId,
    employeeId: sale.employeeId || '',
    amount,
    paymentDate: new Date(`${form.value.paymentDate}T00:00:00`).toISOString(),
    branchId: sale.branchId || '',
    paymentType: 'Sale Payment',
    memo: form.value.memo.trim()
  }

  customerPayments.value.unshift(payment)

  sales.value[saleIndex] = {
    ...sale,
    totalReceived: newReceived,
    balance: newBalance,
    status,
    statusDate: {
      ...(sale.statusDate || {}),
      [status.toLowerCase()]: now.toISOString()
    }
  }

  saveLocalData('customerPayments', customerPayments.value)
  saveLocalData('sales', sales.value)

  createReceipt(payment)

  window.dispatchEvent(new Event('customer-payments-updated'))
  window.dispatchEvent(new Event('sales-updated'))

  ElMessage.success('Payment and receipt created successfully')

  closeDialog()
}

function refreshData() {
  loadData()
  ElMessage.success('Data refreshed')
}

function getStatusClass(status) {
  if (status === 'Closed') {
    return 'bg-green-100 text-green-700'
  }

  if (status === 'Partial') {
    return 'bg-amber-100 text-amber-700'
  }

  return 'bg-red-100 text-red-700'
}

function handleStorageChange() {
  loadData()
}

onMounted(() => {
  loadData()

  window.addEventListener('storage', handleStorageChange)
  window.addEventListener('sales-updated', loadData)
  window.addEventListener('customers-updated', loadData)
  window.addEventListener('customer-payments-updated', loadData)
})

onUnmounted(() => {
  window.removeEventListener('storage', handleStorageChange)
  window.removeEventListener('sales-updated', loadData)
  window.removeEventListener('customers-updated', loadData)
  window.removeEventListener('customer-payments-updated', loadData)
})
</script>
<template>
  <div class="min-h-full space-y-5 p-4">
    <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <h1 class="text-2xl font-bold text-slate-800">Customer Payments</h1>
        <p class="mt-1 text-sm text-slate-500">
          Manage customer payments and outstanding balances
        </p>
      </div>

      <div class="flex gap-2">
        <button
          @click="refreshData"
          class="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw :size="17" />
          Refresh
        </button>

        <button
          @click="openAddPayment()"
          class="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus :size="18" />
          Add Payment
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div class="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500">Total Payments</p>
            <h2 class="mt-2 text-2xl font-bold text-slate-800">
              {{ customerPayments.length }}
            </h2>
          </div>
          <div class="rounded-lg bg-blue-50 p-3 text-blue-600">
            <Wallet :size="23" />
          </div>
        </div>
      </div>

      <div class="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500">Total Received</p>
            <h2 class="mt-2 text-2xl font-bold text-green-600">
              {{ formatMoney(totalReceived) }} ៛
            </h2>
          </div>
          <div class="rounded-lg bg-green-50 p-3 text-green-600">
            <CheckCircle :size="23" />
          </div>
        </div>
      </div>

      <div class="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500">Outstanding Balance</p>
            <h2 class="mt-2 text-2xl font-bold text-red-600">
              {{ formatMoney(totalOutstanding) }} ៛
            </h2>
          </div>
          <div class="rounded-lg bg-red-50 p-3 text-red-600">
            <Wallet :size="23" />
          </div>
        </div>
      </div>
    </div>

    <div class="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
      <div class="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 class="text-lg font-semibold text-slate-800">
            Outstanding Sales
          </h2>
          <p class="text-sm text-slate-500">
            Sales that still have unpaid balances
          </p>
        </div>

        <span class="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
          {{ outstandingSales.length }} unpaid sales
        </span>
      </div>

      <div class="w-full overflow-x-auto">
        <table class="w-full min-w-[750px] text-left text-sm">
          <thead class="bg-slate-50 text-slate-600">
            <tr>
              <th class="px-4 py-3 font-semibold">Sale ID</th>
              <th class="px-4 py-3 font-semibold">Date</th>
              <th class="px-4 py-3 font-semibold">Customer</th>
              <th class="px-4 py-3 text-right font-semibold">Total</th>
              <th class="px-4 py-3 text-right font-semibold">Received</th>
              <th class="px-4 py-3 text-right font-semibold">Balance</th>
              <th class="px-4 py-3 text-center font-semibold">Status</th>
              <th class="px-4 py-3 text-center font-semibold">Action</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="sale in outstandingSales"
              :key="getId(sale)"
              class="border-b border-slate-100 hover:bg-slate-50"
            >
              <td class="px-4 py-3 font-medium text-slate-700">
                {{ getSaleNumber(sale) }}
              </td>

              <td class="px-4 py-3 text-slate-600">
                {{ formatDate(sale.tranDate) }}
              </td>

              <td class="px-4 py-3 text-slate-700">
                {{ getCustomerName(sale.customerId) }}
              </td>

              <td class="px-4 py-3 text-right">
                {{ formatMoney(sale.total) }} ៛
              </td>

              <td class="px-4 py-3 text-right text-green-600">
                {{ formatMoney(getSaleReceived(sale)) }} ៛
              </td>

              <td class="px-4 py-3 text-right font-semibold text-red-600">
                {{ formatMoney(getSaleBalance(sale)) }} ៛
              </td>

              <td class="px-4 py-3 text-center">
                <span
                  class="rounded-full px-3 py-1 text-xs font-semibold"
                  :class="getStatusClass(getSaleStatus(sale))"
                >
                  {{ getSaleStatus(sale) }}
                </span>
              </td>

              <td class="px-4 py-3 text-center">
                <button
                  @click="openAddPayment(sale)"
                  class="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                >
                  Receive
                </button>
              </td>
            </tr>

            <tr v-if="outstandingSales.length === 0">
              <td colspan="8" class="px-4 py-10 text-center text-slate-400">
                No outstanding sales found
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
      <div class="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 class="text-lg font-semibold text-slate-800">
            Payment History
          </h2>
          <p class="text-sm text-slate-500">
            All payments received from customers
          </p>
        </div>

        <div class="relative w-full sm:w-72">
          <Search
            :size="18"
            class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            v-model="search"
            type="text"
            placeholder="Search customer or sale..."
            class="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div class="w-full overflow-x-auto">
        <table class="w-full min-w-[750px] text-left text-sm">
          <thead class="bg-slate-50 text-slate-600">
            <tr>
              <th class="px-4 py-3 font-semibold">Payment ID</th>
              <th class="px-4 py-3 font-semibold">Date</th>
              <th class="px-4 py-3 font-semibold">Customer</th>
              <th class="px-4 py-3 font-semibold">Sale ID</th>
              <th class="px-4 py-3 font-semibold">Employee</th>
              <th class="px-4 py-3 text-right font-semibold">Amount</th>
              <th class="px-4 py-3 font-semibold">Memo</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="payment in filteredPayments"
              :key="payment._id"
              class="border-b border-slate-100 hover:bg-slate-50"
            >
              <td class="px-4 py-3 font-medium text-slate-700">
                {{ payment._id }}
              </td>

              <td class="px-4 py-3 text-slate-600">
                {{ formatDate(payment.paymentDate) }}
              </td>

              <td class="px-4 py-3 text-slate-700">
                {{ getCustomerName(payment.customerId) }}
              </td>

              <td class="px-4 py-3 text-slate-700">
                {{ payment.saleId }}
              </td>

              <td class="px-4 py-3 text-slate-600">
                {{ getEmployeeName(payment.employeeId) }}
              </td>

              <td class="px-4 py-3 text-right font-semibold text-green-600">
                {{ formatMoney(payment.amount) }} ៛
              </td>

              <td class="px-4 py-3 text-slate-500">
                {{ payment.memo || '-' }}
              </td>
            </tr>

            <tr v-if="filteredPayments.length === 0">
              <td colspan="7" class="px-4 py-10 text-center text-slate-400">
                No payment records found
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <el-dialog
      v-model="showDialog"
      title="Receive Customer Payment"
      width="500px"
      :close-on-click-modal="false"
      @closed="selectedSale = null"
    >
      <div class="space-y-4">
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            Sale ID <span class="text-red-500">*</span>
          </label>

          <el-select
            v-model="form.saleId"
            placeholder="Select sale"
            class="w-full"
            filterable
            @change="handleSaleChange"
          >
            <el-option
              v-for="sale in outstandingSales"
              :key="getId(sale)"
              :label="`${getSaleNumber(sale)} - ${getCustomerName(sale.customerId)}`"
              :value="getId(sale)"
            />
          </el-select>

          <p v-if="errors.saleId" class="mt-1 text-xs text-red-500">
            {{ errors.saleId }}
          </p>
        </div>

        <div
          v-if="selectedSale"
          class="rounded-lg border border-blue-100 bg-blue-50 p-4"
        >
          <div class="flex justify-between text-sm">
            <span class="text-slate-600">Customer</span>
            <span class="font-semibold text-slate-800">
              {{ getCustomerName(selectedSale.customerId) }}
            </span>
          </div>

          <div class="mt-2 flex justify-between text-sm">
            <span class="text-slate-600">Sale Total</span>
            <span class="font-medium">
              {{ formatMoney(selectedSale.total) }} ៛
            </span>
          </div>

          <div class="mt-2 flex justify-between text-sm">
            <span class="text-slate-600">Already Received</span>
            <span class="font-medium text-green-600">
              {{ formatMoney(getSaleReceived(selectedSale)) }} ៛
            </span>
          </div>

          <div class="mt-2 flex justify-between border-t border-blue-100 pt-2 text-sm">
            <span class="font-semibold text-slate-700">Outstanding Balance</span>
            <span class="font-bold text-red-600">
              {{ formatMoney(getSaleBalance(selectedSale)) }} ៛
            </span>
          </div>
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            Payment Date <span class="text-red-500">*</span>
          </label>

          <el-date-picker
            v-model="form.paymentDate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="Select date"
            class="w-full"
          />

          <p v-if="errors.paymentDate" class="mt-1 text-xs text-red-500">
            {{ errors.paymentDate }}
          </p>
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            Received Amount (KHR) <span class="text-red-500">*</span>
          </label>

          <el-input-number
            v-model="form.amount"
            :min="0"
            :max="selectedSale ? getSaleBalance(selectedSale) : undefined"
            :controls="false"
            class="w-full"
            placeholder="Enter received amount"
          />

          <p v-if="errors.amount" class="mt-1 text-xs text-red-500">
            {{ errors.amount }}
          </p>
        </div>

        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">
            Memo
          </label>

          <el-input
            v-model="form.memo"
            type="textarea"
            :rows="3"
            placeholder="Enter memo..."
          />
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button @click="closeDialog">
            Cancel
          </el-button>

          <el-button type="primary" @click="savePayment">
            Save Payment
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
