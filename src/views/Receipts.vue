
<template>
  <div class="min-h-screen bg-slate-50 p-6">
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
      <div>
        <p class="text-sm text-slate-500 mt-1">
          Manage customer payments and receipts
        </p>
      </div>
      <el-button type="primary" size="large" @click="openAdd">
        <el-icon class="mr-1"><Plus /></el-icon>
        New Receipt
      </el-button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div class="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
        <div class="flex justify-between items-center">
          <p class="text-sm text-slate-500">Total Receipts</p>
          <div class="bg-blue-50 p-3 rounded-lg">
            <el-icon class="text-blue-600 text-xl"><Document /></el-icon>
          </div>
        </div>
        <h2 class="text-2xl font-bold text-blue-600 mt-2">
          {{ receipts.length }}
        </h2>
      </div>

      <div class="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
        <div class="flex justify-between items-center">
          <p class="text-sm text-slate-500">Total Received</p>
          <div class="bg-green-50 p-3 rounded-lg">
            <el-icon class="text-green-600 text-xl"><Money /></el-icon>
          </div>
        </div>
        <h2 class="text-2xl font-bold text-green-600 mt-2">
          ${{ totalReceived.toFixed(2) }}
        </h2>
      </div>

      <div class="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
        <div class="flex justify-between items-center">
          <p class="text-sm text-slate-500">Total Discount</p>
          <div class="bg-orange-50 p-3 rounded-lg">
            <el-icon class="text-orange-500 text-xl"><Discount /></el-icon>
          </div>
        </div>
        <h2 class="text-2xl font-bold text-orange-500 mt-2">
          ${{ totalDiscount.toFixed(2) }}
        </h2>
      </div>
    </div>

    <div class="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-5">
        <h2 class="text-lg font-bold text-slate-800 flex items-center gap-2">
          <el-icon class="text-blue-600"><List /></el-icon>
          Receipts List
        </h2>

        <el-input
          v-model="search"
          placeholder="Search Receipt or Customer..."
          clearable
          class="!w-full md:!w-80"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>

      <el-table :data="filteredReceipts" stripe style="width: 100%">
        <el-table-column prop="_id" label="Receipt ID" min-width="110">
          <template #default="scope">
            <span class="flex items-center gap-2 font-medium text-blue-600">
              <el-icon><Tickets /></el-icon>
              {{ scope.row._id }}
            </span>
          </template>
        </el-table-column>

        <el-table-column prop="saleId" label="Sale ID" min-width="110" />

        <el-table-column prop="tranDate" label="Date" min-width="130">
          <template #default="scope">
            <span class="flex items-center gap-2">
              <el-icon class="text-slate-400"><Calendar /></el-icon>
              {{ scope.row.tranDate }}
            </span>
          </template>
        </el-table-column>

        <el-table-column prop="customerName" label="Customer" min-width="150">
          <template #default="scope">
            <span class="flex items-center gap-2">
              <el-icon class="text-blue-500"><User /></el-icon>
              {{ scope.row.customerName }}
            </span>
          </template>
        </el-table-column>

        <el-table-column prop="employeeName" label="Employee" min-width="150">
          <template #default="scope">
            <span class="flex items-center gap-2">
              <el-icon class="text-purple-500"><Avatar /></el-icon>
              {{ scope.row.employeeName }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="Receive" min-width="130" align="right">
          <template #default="scope">
            <span class="font-semibold text-green-600">
              <el-icon class="align-middle"><Money /></el-icon>
              ${{ Number(scope.row.receive || 0).toFixed(2) }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="Discount" min-width="120" align="right">
          <template #default="scope">
            <span class="text-orange-500">
              <el-icon class="align-middle"><Discount /></el-icon>
              ${{ Number(scope.row.discount || 0).toFixed(2) }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="Action" width="150" fixed="right" align="center">
          <template #default="scope">
            <el-tooltip content="View Receipt" placement="top">
              <el-button type="primary" circle plain @click="viewReceipt(scope.row)">
                <el-icon><View /></el-icon>
              </el-button>
            </el-tooltip>

            <el-tooltip content="Delete Receipt" placement="top">
              <el-button type="danger" circle plain @click="deleteReceipt(scope.row._id)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </el-tooltip>
          </template>
        </el-table-column>

        <template #empty>
          <el-empty description="No receipts found">
            <el-icon class="text-3xl text-slate-400"><Document /></el-icon>
          </el-empty>
        </template>
      </el-table>
    </div>

    <el-dialog
      v-model="dialogVisible"
      width="75%"
      top="5vh"
      destroy-on-close
    >
      <template #header>
        <div class="flex items-center gap-2 text-lg font-bold text-slate-800">
          <el-icon class="text-blue-600"><CirclePlus /></el-icon>
          Create New Receipt
        </div>
      </template>

      <div class="space-y-5">
        <div>
          <h3 class="font-bold text-slate-800 mb-3 flex items-center gap-2">
            <el-icon class="text-blue-600"><InfoFilled /></el-icon>
            Receipt Information
          </h3>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-600 mb-1">
                <el-icon><Calendar /></el-icon>
                Receipt Date
              </label>

              <el-date-picker
                v-model="form.tranDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="Select date"
                class="!w-full"
                :class="{ 'error-input': errors.tranDate }"
                @change="clearError('tranDate')"
              />

              <p v-if="errors.tranDate" class="text-red-500 text-xs mt-1 flex items-center gap-1">
                <el-icon><WarningFilled /></el-icon>
                Please select receipt date
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-600 mb-1">
                <el-icon><User /></el-icon>
                Customer
              </label>

              <el-select
                v-model="form.customerId"
                placeholder="Select customer"
                filterable
                clearable
                class="!w-full"
                :class="{ 'error-input': errors.customerId }"
                @change="changeCustomer"
              >
                <el-option
                  v-for="customer in customers"
                  :key="customer._id"
                  :label="customer.name"
                  :value="customer._id"
                >
                  <span class="flex items-center gap-2">
                    <el-icon><User /></el-icon>
                    {{ customer.name }}
                  </span>
                </el-option>
              </el-select>

              <p v-if="errors.customerId" class="text-red-500 text-xs mt-1 flex items-center gap-1">
                <el-icon><WarningFilled /></el-icon>
                Please select customer
              </p>

              <p v-if="customers.length === 0" class="text-orange-500 text-xs mt-1 flex items-center gap-1">
                <el-icon><WarningFilled /></el-icon>
                No customers found. Please add customers first.
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-600 mb-1">
                <el-icon><Avatar /></el-icon>
                Employee
              </label>

              <el-select
                v-model="form.employeeId"
                placeholder="Select employee"
                filterable
                clearable
                class="!w-full"
                :class="{ 'error-input': errors.employeeId }"
                @change="changeEmployee"
              >
                <el-option
                  v-for="employee in employees"
                  :key="employee._id"
                  :label="employee.name"
                  :value="employee._id"
                >
                  <span class="flex items-center gap-2">
                    <el-icon><Avatar /></el-icon>
                    {{ employee.name }}
                  </span>
                </el-option>
              </el-select>

              <p v-if="errors.employeeId" class="text-red-500 text-xs mt-1 flex items-center gap-1">
                <el-icon><WarningFilled /></el-icon>
                Please select employee with a valid Branch ID
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-600 mb-1">
                Sale  <span class="text-red-500">*</span>
              </label>

              <el-select
                v-model="form.sale"
                placeholder="Select Sale "
                filterable
                clearable
                class="!w-full"
                :class="{ 'error-input': errors.sale }"
                @change="clearError('sale')"
              >
                <el-option
                  v-for="sale in sales"
                  :key="sale._id"
                  :label="String(sale._id)"
                  :value="sale._id"
                />
              </el-select>

              <p v-if="errors.saleId" class="text-red-500 text-xs mt-1 flex items-center gap-1">
                <el-icon><WarningFilled /></el-icon>
                Please select Sale 
              </p>
            </div>
          </div>
        </div>

        <el-divider />

        <div>
          <h3 class="font-bold text-slate-800 mb-3 flex items-center gap-2">
            <el-icon class="text-green-600"><Money /></el-icon>
            Payment Information
          </h3>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-600 mb-1">
                <el-icon><Wallet /></el-icon>
                Receive Amount ($)
              </label>

              <el-input-number
                v-model="form.receive"
                :min="0"
                :precision="2"
                :step="1"
                controls-position="right"
                class="!w-full"
                :class="{ 'error-input': errors.receive }"
                @change="clearError('receive')"
              />

              <p v-if="errors.receive" class="text-red-500 text-xs mt-1 flex items-center gap-1">
                <el-icon><WarningFilled /></el-icon>
                Please enter a valid receive amount.
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-600 mb-1">
                <el-icon><Discount /></el-icon>
                Discount ($)
              </label>

              <el-input-number
                v-model="form.discount"
                :min="0"
                :precision="2"
                :step="1"
                controls-position="right"
                class="!w-full"
                @change="clearError('discount')"
              />
            </div>
          </div>

          <div class="mt-4">
            <label class="block text-sm font-medium text-slate-600 mb-1">
              <el-icon><EditPen /></el-icon>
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

        <div class="bg-blue-50 rounded-xl p-5">
          <h3 class="font-bold text-blue-800 mb-4 flex items-center gap-2">
            <el-icon><Wallet /></el-icon>
            Payment Summary
          </h3>

          <div class="flex justify-between text-slate-600 mb-2">
            <span class="flex items-center gap-2">
              <el-icon><Money /></el-icon>
              Receive Amount
            </span>
            <span>${{ Number(form.receive || 0).toFixed(2) }}</span>
          </div>

          <div class="flex justify-between text-slate-600 mb-2">
            <span class="flex items-center gap-2">
              <el-icon><Discount /></el-icon>
              Discount
            </span>
            <span>${{ Number(form.discount || 0).toFixed(2) }}</span>
          </div>

          <el-divider class="!my-2" />

          <div class="flex justify-between items-center">
            <span class="font-bold text-slate-800 flex items-center gap-2">
              <el-icon><CircleCheck /></el-icon>
              Total Payment
            </span>
            <span class="text-2xl font-bold text-blue-600">
              ${{ paymentTotal.toFixed(2) }}
            </span>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button @click="dialogVisible = false">
            <el-icon class="mr-1"><Close /></el-icon>
            Cancel
          </el-button>

          <el-button type="primary" @click="saveReceipt">
            <el-icon class="mr-1"><Check /></el-icon>
            Save Receipt
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" width="90%">
      <template #header>
        <div class="flex items-center gap-2 text-lg font-bold text-slate-800">
          <el-icon class="text-blue-600"><Tickets /></el-icon>
          Receipt Details
        </div>
      </template>

      <div v-if="selectedReceipt" class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <p class="flex items-center gap-2">
            <el-icon class="text-blue-600"><Tickets /></el-icon>
            <b>Receipt ID:</b> {{ selectedReceipt._id }}
          </p>

          <p class="flex items-center gap-2">
            <el-icon class="text-blue-600"><Document /></el-icon>
            <b>Sale:</b> {{ selectedReceipt.sale }}
          </p>

          <p class="flex items-center gap-2">
            <el-icon class="text-slate-500"><Calendar /></el-icon>
            <b>Date:</b> {{ selectedReceipt.tranDate }}
          </p>

          <p class="flex items-center gap-2">
            <el-icon class="text-blue-500"><User /></el-icon>
            <b>Customer:</b> {{ selectedReceipt.customerName }}
          </p>

          <p class="flex items-center gap-2">
            <el-icon class="text-purple-500"><Avatar /></el-icon>
            <b>Employee:</b> {{ selectedReceipt.employeeName }}
          </p>

          <p class="flex items-center gap-2">
            <el-icon class="text-orange-500"><OfficeBuilding /></el-icon>
            <b>Branch ID:</b> {{ selectedReceipt.branchId }}
          </p>
        </div>

        <div class="bg-slate-50 rounded-xl p-5 space-y-3">
          <div class="flex justify-between items-center">
            <span class="flex items-center gap-2">
              <el-icon class="text-green-600"><Money /></el-icon>
              Receive Amount
            </span>
            <b class="text-green-600">
              ${{ Number(selectedReceipt.receive || 0).toFixed(2) }}
            </b>
          </div>

          <div class="flex justify-between items-center">
            <span class="flex items-center gap-2">
              <el-icon class="text-orange-500"><Discount /></el-icon>
              Discount
            </span>
            <b class="text-orange-500">
              ${{ Number(selectedReceipt.discount || 0).toFixed(2) }}
            </b>
          </div>

          <el-divider class="!my-2" />

          <div class="flex justify-between text-lg text-blue-600">
            <span class="font-bold flex items-center gap-2">
              <el-icon><CircleCheck /></el-icon>
              Total Payment
            </span>
            <b>
              ${{
                (
                  Number(selectedReceipt.receive || 0) +
                  Number(selectedReceipt.discount || 0)
                ).toFixed(2)
              }}
            </b>
          </div>

          <div v-if="selectedReceipt.memo">
            <p class="text-sm text-slate-500 flex items-center gap-2">
              <el-icon><EditPen /></el-icon>
              Memo
            </p>
            <p class="mt-1">{{ selectedReceipt.memo }}</p>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="detailVisible = false">
          <el-icon class="mr-1"><Close /></el-icon>
          Close
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

import {
  Plus,
  Search,
  View,
  Delete,
  Tickets,
  Document,
  Money,
  Discount,
  List,
  Calendar,
  User,
  Avatar,
  CirclePlus,
  InfoFilled,
  WarningFilled,
  Wallet,
  EditPen,
  CircleCheck,
  Close,
  Check,
  OfficeBuilding
} from '@element-plus/icons-vue'

function getLocalDate() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function loadStorage(key, fallback = []) {
  try {
    const data = localStorage.getItem(key)
    const parsed = data ? JSON.parse(data) : fallback

    if (Array.isArray(parsed)) return parsed
    if (Array.isArray(parsed?.items)) return parsed.items
    if (Array.isArray(parsed?.data)) return parsed.data

    return fallback
  } catch {
    return fallback
  }
}

const customers = ref([])
const employees = ref([])
const sales = ref([])
const receipts = ref(loadStorage('receipts', []))

const search = ref('')
const dialogVisible = ref(false)
const detailVisible = ref(false)

const selectedReceipt = ref(null)
const errors = ref({})

function emptyForm() {
  return {
    tranDate: getLocalDate(),
    branchId: '',
    customerId: '',
    employeeId: '',
    saleId: '',
    receive: 0,
    discount: 0,
    memo: ''
  }
}

const form = ref(emptyForm())

function loadCustomers() {
  customers.value = loadStorage('customers', [])
}

function loadEmployees() {
  employees.value = loadStorage('employees', [])
}

function loadSales() {
  sales.value = loadStorage('sales', [])
}

onMounted(() => {
  loadCustomers()
  loadEmployees()
  loadSales()
  receipts.value = loadStorage('receipts', [])

  window.addEventListener('customers-updated', loadCustomers)
  window.addEventListener('employees-updated', loadEmployees)
  window.addEventListener('sales-updated', loadSales)
  window.addEventListener('storage', loadSales)
})

onBeforeUnmount(() => {
  window.removeEventListener('customers-updated', loadCustomers)
  window.removeEventListener('employees-updated', loadEmployees)
  window.removeEventListener('sales-updated', loadSales)
  window.removeEventListener('storage', loadSales)
})

watch(
  receipts,
  value => {
    localStorage.setItem('receipts', JSON.stringify(value))
    window.dispatchEvent(new Event('receipts-updated'))
  },
  { deep: true }
)

const totalReceived = computed(() => {
  return receipts.value.reduce(
    (sum, receipt) => sum + Number(receipt.receive || 0),
    0
  )
})

const totalDiscount = computed(() => {
  return receipts.value.reduce(
    (sum, receipt) => sum + Number(receipt.discount || 0),
    0
  )
})

const paymentTotal = computed(() => {
  return (
    Number(form.value.receive || 0) +
    Number(form.value.discount || 0)
  )
})

const filteredReceipts = computed(() => {
  const keyword = search.value.toLowerCase()

  return receipts.value.filter(receipt => {
    return (
      String(receipt._id || '').toLowerCase().includes(keyword) ||
      String(receipt.saleId || '').toLowerCase().includes(keyword) ||
      String(receipt.customerName || '').toLowerCase().includes(keyword)
    )
  })
})

function nextReceiptId() {
  const numbers = receipts.value.map(receipt => {
    const number = Number(receipt._id)
    return Number.isFinite(number) ? number : 0
  })

  return Math.max(0, ...numbers) + 1
}

function openAdd() {
  loadCustomers()
  loadEmployees()
  loadSales()

  form.value = emptyForm()
  errors.value = {}
  dialogVisible.value = true
}

function clearError(field) {
  errors.value[field] = false
}

function changeCustomer() {
  clearError('customerId')
}

function changeEmployee() {
  const employee = employees.value.find(
    item => String(item._id) === String(form.value.employeeId)
  )

  form.value.branchId = employee?.branchId ?? ''

  clearError('employeeId')
}

function validateForm() {
  errors.value = {}

  if (!form.value.tranDate) {
    errors.value.tranDate = true
  }

  if (!form.value.customerId) {
    errors.value.customerId = true
  }

  if (!form.value.employeeId || !form.value.branchId) {
    errors.value.employeeId = true
  }

  if (!form.value.saleId) {
    errors.value.saleId = true
  }

  if (Number(form.value.receive) <= 0) {
    errors.value.receive = true
  }

  return Object.keys(errors.value).length === 0
}

function saveReceipt() {
  if (!validateForm()) {
    ElMessage.warning('Please complete all required fields')
    return
  }

  const customer = customers.value.find(
    item => String(item._id) === String(form.value.customerId)
  )

  const employee = employees.value.find(
    item => String(item._id) === String(form.value.employeeId)
  )

  const sale = sales.value.find(
    item => String(item._id) === String(form.value.saleId)
  )

  if (!customer || !employee || !sale) {
    ElMessage.error('Customer, employee or sale not found')
    return
  }

  const newReceipt = {
    _id: nextReceiptId(),
    tranDate: form.value.tranDate,
    branchId: form.value.branchId,
    saleId: form.value.saleId,
    customerId: form.value.customerId,
    customerName: customer.name,
    employeeId: form.value.employeeId,
    employeeName: employee.name,
    receive: Number(form.value.receive),
    discount: Number(form.value.discount),
    memo: form.value.memo
  }

  receipts.value.unshift(newReceipt)

  dialogVisible.value = false

  ElMessage.success('Receipt created successfully')
}

function viewReceipt(receipt) {
  selectedReceipt.value = receipt
  detailVisible.value = true
}

function deleteReceipt(id) {
  ElMessageBox.confirm(
    'Are you sure you want to delete this receipt?',
    'Warning',
    {
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  )
    .then(() => {
      receipts.value = receipts.value.filter(
        item => String(item._id) !== String(id)
      )

      ElMessage.success('Receipt deleted successfully')
    })
    .catch(() => {})
}
</script>

<style scoped>
:deep(.error-input .el-input__wrapper),
:deep(.error-input .el-select__wrapper),
:deep(.error-input.el-select .el-select__wrapper),
:deep(.error-input.el-date-editor .el-input__wrapper),
:deep(.error-input.el-input-number .el-input__wrapper) {
  box-shadow: 0 0 0 1px red inset !important;
}
</style>
