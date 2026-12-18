
<template>
  <div class="space-y-6">
    <div class="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
      <div>
        <h1 class="flex items-center gap-2 text-2xl font-bold text-slate-800">
          <el-icon :size="25" class="text-blue-600">
            <Wallet />
          </el-icon>
          Payment Management
        </h1>
        <p class="mt-1 text-gray-500">Manage vendor payments</p>
      </div>
      <el-button type="primary" @click="openAdd">
        <el-icon class="mr-1"><Plus /></el-icon>
        Add Payment
      </el-button>
    </div>
    <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div class="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500">Total Payments</p>
            <h2 class="mt-2 text-2xl font-bold text-slate-800">
              {{ payments.length }}
            </h2>
          </div>
          <div class="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-100">
            <el-icon :size="23" class="text-blue-600"><Wallet /></el-icon>
          </div>
        </div>
      </div>
      <div class="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500">Total Paid</p>
            <h2 class="mt-2 text-2xl font-bold text-green-600">
              ${{ totalPaid.toFixed(2) }}
            </h2>
          </div>
          <div class="flex h-11 w-11 items-center justify-center rounded-lg bg-green-100">
            <el-icon :size="23" class="text-green-600"><Money /></el-icon>
          </div>
        </div>
      </div>
      <div class="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500">Total Discount</p>
            <h2 class="mt-2 text-2xl font-bold text-orange-600">
              ${{ totalDiscount.toFixed(2) }}
            </h2>
          </div>
          <div class="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-100">
            <el-icon :size="23" class="text-orange-600"><Discount /></el-icon>
          </div>
        </div>
      </div>
    </div>
    <div class="rounded-xl bg-white p-5 shadow-sm">
      <div class="mb-5 flex flex-col justify-between gap-4 md:flex-row">
        <el-input
          v-model="search"
          placeholder="Search payment..."
          clearable
          class="max-w-sm">
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-tag type="info" size="large">
          Total: {{ filteredPayments.length }} Payments
        </el-tag>
      </div>
      <el-table :data="filteredPayments" stripe border>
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
          min-width="120" />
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
        <el-table-column
          prop="memo"
          label="Memo"
          min-width="180"
          show-overflow-tooltip/>
        <el-table-column label="Action" width="150" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              link
              @click="openEdit(scope.row)">
              <el-icon><Edit /></el-icon>
              Edit
            </el-button>
            <el-button
              type="danger"
              link
              @click="deletePayment(scope.row._id)">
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
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? 'Edit Payment' : 'Add Payment'"
      width="600px"
      @closed="resetForm">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        status-icon>
        <div class="grid grid-cols-1 gap-x-4 md:grid-cols-2">
          <el-form-item label="Transaction Date" prop="tranDate">
            <el-date-picker
              v-model="form.tranDate"
              type="date"
              placeholder="Select date"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              class="!w-full"/>
          </el-form-item>
          <el-form-item label="Vendor" prop="vendorId">
            <el-select
              v-model="form.vendorId"
              placeholder="Select vendor"
              filterable
              clearable
              class="!w-full">
              <el-option
                v-for="vendor in vendors"
                :key="vendor._id"
                :label="vendor.name"
                :value="vendor._id"/>
            </el-select>
          </el-form-item>
          <el-form-item label="Employee" prop="employeeId">
            <el-select
              v-model="form.employeeId"
              placeholder="Select employee"
              filterable
              clearable
              class="!w-full">
              <el-option
                v-for="employee in employees"
                :key="employee._id"
                :label="employee.name"
                :value="employee._id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="Purchase ID" prop="purchaseId">
            <el-select
              v-model="form.purchaseId"
              placeholder="Select purchase"
              filterable
              clearable
              class="!w-full">
              <el-option
                v-for="purchase in purchases"
                :key="purchase.refNo"
                :label="purchase.refNo"
                :value="purchase.refNo"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="Paid Amount" prop="paid">
            <el-input
              v-model.number="form.paid"
              type="number"
              min="0"
              placeholder="Enter paid amount">
              <template #prefix>
                <el-icon><Money /></el-icon>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item label="Discount" prop="discount">
            <el-input
              v-model.number="form.discount"
              type="number"
              min="0"
              placeholder="Enter discount">
              <template #prefix>
                <el-icon><Discount /></el-icon>
              </template>
            </el-input>
          </el-form-item>
        </div>
        <el-form-item label="Memo" prop="memo">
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
  Close,
  Check
} from '@element-plus/icons-vue'
function loadLocalData(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]')
    if (Array.isArray(data)) return data
    if (Array.isArray(data?.items)) return data.items
    if (Array.isArray(data?.data)) return data.data

    return []
  } catch {
    return []
  }
}
const payments = ref(loadLocalData('payments'))
const vendors = ref(loadLocalData('vendors'))
const employees = ref(loadLocalData('employees'))
const purchases = ref(loadLocalData('purchases'))
const search = ref('')
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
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
      message: 'Please select purchase ID',
      trigger: 'change'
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
const filteredPayments = computed(() => {
  const keyword = search.value.toLowerCase()
 return payments.value.filter(payment => {
    const vendor = getVendorName(payment.vendorId).toLowerCase()
    const employee = getEmployeeName(payment.employeeId).toLowerCase()
    return (
      String(payment.tranDate || '').toLowerCase().includes(keyword) ||
      String(payment.purchaseId || '').toLowerCase().includes(keyword) ||
      String(payment.paid || '').toLowerCase().includes(keyword) ||
      String(payment.discount || '').toLowerCase().includes(keyword) ||
      String(payment.memo || '').toLowerCase().includes(keyword) ||
      vendor.includes(keyword) ||
      employee.includes(keyword)
    )
  })
})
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
function getVendorName(id) {
  const vendor = vendors.value.find(
    item => String(item._id) === String(id)
  )
  return vendor?.name || id || '-'
}
function getEmployeeName(id) {
  const employee = employees.value.find(
    item => String(item._id) === String(id)
  )
  return employee?.name || id || '-'
}
function getEmployeeBranchId(employeeId) {
  const employee = employees.value.find(
    item => String(item._id) === String(employeeId)
  )
  return employee?.branchId != null
    ? String(employee.branchId)
    : ''
}
function formatDate(date) {
  if (!date) return '-'
  return String(date).slice(0, 10)
}
function loadRelatedData() {
  vendors.value = loadLocalData('vendors')
  employees.value = loadLocalData('employees')
  purchases.value = loadLocalData('purchases')
}
function handleStorageUpdate() {
  loadRelatedData()
}
onMounted(() => {
  loadRelatedData()
  window.addEventListener('storage', handleStorageUpdate)
  window.addEventListener('vendors-updated', handleStorageUpdate)
  window.addEventListener('employees-updated', handleStorageUpdate)
  window.addEventListener('purchases-updated', handleStorageUpdate)
})
onUnmounted(() => {
  window.removeEventListener('storage', handleStorageUpdate)
  window.removeEventListener('vendors-updated', handleStorageUpdate)
  window.removeEventListener('employees-updated', handleStorageUpdate)
  window.removeEventListener('purchases-updated', handleStorageUpdate)
})
watch(
  payments,
  newPayments => {
    localStorage.setItem('payments', JSON.stringify(newPayments))
    window.dispatchEvent(new Event('payments-updated'))
  },
  { deep: true }
)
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
function openEdit(payment) {
  isEdit.value = true
  loadRelatedData()
  form.value = {
    ...payment,
    paid: Number(payment.paid || 0),
    discount: Number(payment.discount || 0),
    memo: payment.memo || ''
  }
  dialogVisible.value = true
}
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
  } catch {
    return
  }
}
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
