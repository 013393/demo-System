
<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <el-icon :size="25" class="text-blue-600">
            <Wallet />
          </el-icon>
          Payment Management
        </h1>
        <p class="text-gray-500 mt-1">
          Manage vendor payments
        </p>
      </div>

      <el-button type="primary" @click="openAdd">
        <el-icon class="mr-1"><Plus /></el-icon>
        Add Payment
      </el-button>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500">Total Payments</p>
            <h2 class="text-2xl font-bold text-slate-800 mt-2">
              {{ payments.length }}
            </h2>
          </div>
          <div class="w-11 h-11 rounded-lg bg-blue-100 flex items-center justify-center">
            <el-icon :size="23" class="text-blue-600"><Wallet /></el-icon>
          </div>
        </div>
      </div>

      <div class="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500">Total Paid</p>
            <h2 class="text-2xl font-bold text-green-600 mt-2">
              ${{ totalPaid.toFixed(2) }}
            </h2>
          </div>
          <div class="w-11 h-11 rounded-lg bg-green-100 flex items-center justify-center">
            <el-icon :size="23" class="text-green-600"><Money /></el-icon>
          </div>
        </div>
      </div>

      <div class="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500">Total Discount</p>
            <h2 class="text-2xl font-bold text-orange-600 mt-2">
              ${{ totalDiscount.toFixed(2) }}
            </h2>
          </div>
          <div class="w-11 h-11 rounded-lg bg-orange-100 flex items-center justify-center">
            <el-icon :size="23" class="text-orange-600"><Discount /></el-icon>
          </div>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white p-5 rounded-xl shadow-sm">
      <div class="flex flex-col md:flex-row justify-between gap-4 mb-5">
        <el-input
          v-model="search"
          placeholder="Search payment..."
          clearable
          class="max-w-sm"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>

        <el-tag type="info" size="large">
          Total: {{ filteredPayments.length }} Payments
        </el-tag>
      </div>

      <el-table :data="filteredPayments" stripe border>
        <el-table-column prop="_id" label="Payment ID" width="115" />

        <el-table-column label="Date" min-width="125">
          <template #default="scope">
            {{ formatDate(scope.row.tranDate) }}
          </template>
        </el-table-column>

        <el-table-column label="Vendor" min-width="150">
          <template #default="scope">
            {{ getVendorName(scope.row.vendorId) }}
          </template>
        </el-table-column>

        <el-table-column label="Employee" min-width="150">
          <template #default="scope">
            {{ getEmployeeName(scope.row.employeeId) }}
          </template>
        </el-table-column>

        <el-table-column
          prop="purchaseId"
          label="Purchase ID"
          min-width="120"
        />

        <el-table-column label="Paid" width="120" align="right">
          <template #default="scope">
            <span class="font-semibold text-green-600">
              ${{ Number(scope.row.paid || 0).toFixed(2) }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="Discount" width="120" align="right">
          <template #default="scope">
            ${{ Number(scope.row.discount || 0).toFixed(2) }}
          </template>
        </el-table-column>

        <el-table-column prop="branchId" label="Branch ID" width="110" />

        <el-table-column label="Action" width="150" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              link
              @click="openEdit(scope.row)"
            >
              <el-icon><Edit /></el-icon>
              Edit
            </el-button>

            <el-button
              type="danger"
              link
              @click="deletePayment(scope.row._id)"
            >
              <el-icon><Delete /></el-icon>
              Delete
            </el-button>
          </template>
        </el-table-column>

        <template #empty>
          <el-empty description="No payments found">
            <el-icon :size="40"><Wallet /></el-icon>
          </el-empty>
        </template>
      </el-table>
    </div>

    <!-- Add / Edit Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? 'Edit Payment' : 'Add Payment'"
      width="600px"
      @closed="resetForm"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        status-icon
      >
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4">

          <!-- Transaction Date -->
          <el-form-item label="Transaction Date" prop="tranDate">
            <el-date-picker
              v-model="form.tranDate"
              type="date"
              placeholder="Select date"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              class="!w-full"
            />
          </el-form-item>

          <!-- Vendor -->
          <el-form-item label="Vendor" prop="vendorId">
            <el-select
              v-model="form.vendorId"
              placeholder="Select vendor"
              filterable
              class="!w-full"
            >
              <el-option
                v-for="vendor in vendors"
                :key="vendor._id"
                :label="vendor.name"
                :value="vendor._id"
              />
            </el-select>
          </el-form-item>

          <!-- Employee -->
          <el-form-item label="Employee" prop="employeeId">
            <el-select
              v-model="form.employeeId"
              placeholder="Select employee"
              filterable
              class="!w-full"
            >
              <el-option
                v-for="employee in employees"
                :key="employee._id"
                :label="employee.name"
                :value="employee._id"
              />
            </el-select>
          </el-form-item>

          <!-- Purchase ID -->
          <el-form-item label="Purchase ID" prop="purchaseId">
            <el-input
              v-model="form.purchaseId"
              placeholder="Enter purchase ID"
              clearable
            >
              <template #prefix>
                <el-icon><Document /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <!-- Paid Amount -->
          <el-form-item label="Paid Amount" prop="paid">
            <el-input
              v-model.number="form.paid"
              type="number"
              min="0"
              placeholder="Enter paid amount"
            >
              <template #prefix>
                <el-icon><Money /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <!-- Discount -->
          <el-form-item label="Discount" prop="discount">
            <el-input
              v-model.number="form.discount"
              type="number"
              min="0"
              placeholder="Enter discount"
            >
              <template #prefix>
                <el-icon><Discount /></el-icon>
              </template>
            </el-input>
          </el-form-item>
        </div>

        <!-- Memo -->
        <el-form-item label="Memo">
          <el-input
            v-model="form.memo"
            type="textarea"
            :rows="3"
            placeholder="Enter memo (Optional)"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">
          <el-icon class="mr-1"><Close /></el-icon>
          Cancel
        </el-button>

        <el-button type="primary" @click="savePayment">
          <el-icon class="mr-1">
            <component :is="isEdit ? Edit : Check" />
          </el-icon>
          {{ isEdit ? 'Update' : 'Save' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  ref,
  computed,
  watch,
  onMounted,
  onUnmounted
} from 'vue'

import {
  ElMessage,
  ElMessageBox
} from 'element-plus'

import {
  Wallet,
  Plus,
  Search,
  Edit,
  Delete,
  Money,
  Discount,
  Document,
  Close,
  Check
} from '@element-plus/icons-vue'

// ==============================
// Data
// ==============================

const payments = ref(
  JSON.parse(localStorage.getItem('payments') || '[]')
)

const vendors = ref(
  JSON.parse(localStorage.getItem('vendors') || '[]')
)

const employees = ref(
  JSON.parse(localStorage.getItem('employees') || '[]')
)

const search = ref('')
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)

// ==============================
// Form
// ==============================

const form = ref({
  _id: '',
  tranDate: '',
  vendorId: '',
  employeeId: '',
  purchaseId: '',
  paid: 0,
  discount: 0,
  memo: '',
  branchId: ''
})

// ==============================
// Validation Rules
// ==============================

const rules = {
  tranDate: [
    {
      required: true,
      message: 'Please select transaction date',
      trigger: 'change'
    }
  ],

  vendorId: [
    {
      required: true,
      message: 'Please select vendor',
      trigger: 'change'
    }
  ],

  employeeId: [
    {
      required: true,
      message: 'Please select employee',
      trigger: 'change'
    }
  ],

  purchaseId: [
    {
      required: true,
      message: 'Please enter purchase ID',
      trigger: ['blur', 'change']
    }
  ],

  paid: [
    {
      required: true,
      message: 'Please enter paid amount',
      trigger: ['blur', 'change']
    },
    {
      validator: (rule, value, callback) => {
        if (
          value === '' ||
          value === null ||
          value === undefined ||
          !Number.isFinite(Number(value)) ||
          Number(value) < 0
        ) {
          callback(new Error('Paid amount must be 0 or greater'))
        } else {
          callback()
        }
      },
      trigger: ['blur', 'change']
    }
  ],

  discount: [
    {
      validator: (rule, value, callback) => {
        if (
          value !== '' &&
          value !== null &&
          value !== undefined &&
          (!Number.isFinite(Number(value)) || Number(value) < 0)
        ) {
          callback(new Error('Discount must be 0 or greater'))
        } else {
          callback()
        }
      },
      trigger: ['blur', 'change']
    }
  ]
}

// ==============================
// Summary
// ==============================

const totalPaid = computed(() =>
  payments.value.reduce(
    (total, payment) => total + Number(payment.paid || 0),
    0
  )
)

const totalDiscount = computed(() =>
  payments.value.reduce(
    (total, payment) => total + Number(payment.discount || 0),
    0
  )
)

// ==============================
// Search
// ==============================

const filteredPayments = computed(() => {
  const keyword = search.value.toLowerCase()

  return payments.value.filter(payment => {
    const vendor = getVendorName(payment.vendorId).toLowerCase()
    const employee = getEmployeeName(payment.employeeId).toLowerCase()

    return (
      String(payment._id || '').toLowerCase().includes(keyword) ||
      String(payment.purchaseId || '').toLowerCase().includes(keyword) ||
      vendor.includes(keyword) ||
      employee.includes(keyword) ||
      String(payment.branchId || '').toLowerCase().includes(keyword)
    )
  })
})

// ==============================
// Generate Payment ID
// ==============================

function generatePaymentId() {
  const maxId = payments.value.reduce((max, payment) => {
    const number = Number(
      String(payment._id || '').replace('PAY', '')
    )

    return Number.isFinite(number)
      ? Math.max(max, number)
      : max
  }, 0)

  return `PAY${String(maxId + 1).padStart(3, '0')}`
}

// ==============================
// Get Vendor Name
// ==============================

function getVendorName(id) {
  const vendor = vendors.value.find(
    item => String(item._id) === String(id)
  )

  return vendor?.name || id || '-'
}

// ==============================
// Get Employee Name
// ==============================

function getEmployeeName(id) {
  const employee = employees.value.find(
    item => String(item._id) === String(id)
  )

  return employee?.name || id || '-'
}

// ==============================
// Get Branch ID From Employee
// ==============================

function getEmployeeBranchId(employeeId) {
  const employee = employees.value.find(
    item => String(item._id) === String(employeeId)
  )

  return employee?.branchId != null
    ? String(employee.branchId)
    : ''
}

// ==============================
// Format Date
// ==============================

function formatDate(date) {
  if (!date) return '-'

  return String(date).slice(0, 10)
}

// ==============================
// Load Related Data
// ==============================

function loadRelatedData() {
  vendors.value = JSON.parse(
    localStorage.getItem('vendors') || '[]'
  )

  employees.value = JSON.parse(
    localStorage.getItem('employees') || '[]'
  )
}

// ==============================
// Listen For Updates
// ==============================

function handleStorageUpdate(event) {
  if (
    event.type === 'storage' ||
    event.type === 'vendors-updated' ||
    event.type === 'employees-updated'
  ) {
    loadRelatedData()
  }
}

onMounted(() => {
  loadRelatedData()

  window.addEventListener('storage', handleStorageUpdate)
  window.addEventListener('vendors-updated', handleStorageUpdate)
  window.addEventListener('employees-updated', handleStorageUpdate)
})

onUnmounted(() => {
  window.removeEventListener('storage', handleStorageUpdate)
  window.removeEventListener('vendors-updated', handleStorageUpdate)
  window.removeEventListener('employees-updated', handleStorageUpdate)
})

// ==============================
// Save To LocalStorage
// ==============================

watch(
  payments,
  newPayments => {
    localStorage.setItem(
      'payments',
      JSON.stringify(newPayments)
    )

    window.dispatchEvent(
      new Event('payments-updated')
    )
  },
  { deep: true }
)

// ==============================
// Reset Form
// ==============================

function resetForm() {
  form.value = {
    _id: '',
    tranDate: '',
    vendorId: '',
    employeeId: '',
    purchaseId: '',
    paid: 0,
    discount: 0,
    memo: '',
    branchId: ''
  }

  formRef.value?.clearValidate()
}

// ==============================
// Open Add Dialog
// ==============================

function openAdd() {
  isEdit.value = false

  loadRelatedData()

  form.value = {
    _id: generatePaymentId(),
    tranDate: new Date().toISOString().slice(0, 10),
    vendorId: '',
    employeeId: '',
    purchaseId: '',
    paid: 0,
    discount: 0,
    memo: '',
    branchId: ''
  }

  dialogVisible.value = true
}

// ==============================
// Open Edit Dialog
// ==============================

function openEdit(payment) {
  isEdit.value = true

  loadRelatedData()

  form.value = {
    ...payment,
    discount: Number(payment.discount || 0),
    paid: Number(payment.paid || 0)
  }

  dialogVisible.value = true
}

// ==============================
// Save Payment
// ==============================

async function savePayment() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    if (
      Number(form.value.paid) < 0 ||
      Number(form.value.discount || 0) < 0
    ) {
      ElMessage.error('Amount cannot be negative')
      return
    }

    const paymentData = {
      ...form.value,
      branchId: getEmployeeBranchId(form.value.employeeId),
      paid: Number(form.value.paid),
      discount: Number(form.value.discount || 0),
      memo: (form.value.memo || '').trim()
    }

    if (isEdit.value) {
      const index = payments.value.findIndex(
        payment => payment._id === form.value._id
      )

      if (index !== -1) {
        payments.value[index] = paymentData
      }

      ElMessage.success('Payment updated successfully')
    } else {
      payments.value.push(paymentData)

      ElMessage.success('Payment added successfully')
    }

    dialogVisible.value = false

  } catch (error) {
    // Form validation error
  }
}

// ==============================
// Delete Payment
// ==============================

function deletePayment(id) {
  ElMessageBox.confirm(
    'Are you sure you want to delete this payment?',
    'Warning',
    {
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  )
    .then(() => {
      payments.value = payments.value.filter(
        payment => payment._id !== id
      )

      ElMessage.success('Payment deleted successfully')
    })
    .catch(() => {})
}
</script>
