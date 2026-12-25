<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <div>
        <p class="text-gray-500 mt-1">
          Manage your customers
        </p>
      </div>
    </div>
    <div class="bg-white p-5 rounded-xl shadow-sm mx-2">
      <div class="flex justify-between mb-5">
        <el-button type="primary" @click="openAdd">
        <el-icon><Plus /></el-icon>
        Add Customer
      </el-button>
        <el-input
          v-model="search"
          placeholder="Search customer..."
          clearable
          class="max-w-sm">
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-tag type="info">
          Total: {{ filteredCustomers.length }} Customers
        </el-tag>
      </div>
      <el-table :data="filteredCustomers" stripe border>
        <el-table-column prop="_id" label="Customer ID" width="130" />
        <el-table-column prop="name" label="Customer Name" min-width="180" />
        <el-table-column prop="address" label="Address" min-width="200" />
        <el-table-column prop="telephone" label="Telephone" min-width="140" />
        <el-table-column prop="branchId" label="Branch ID" width="120" />
        <el-table-column label="Status" width="120">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'Active' ? 'success' : 'danger'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Action" width="180" fixed="right">
          <template #default="scope">
            <el-button type="primary" link @click="openEdit(scope.row)">
              Edit
            </el-button>
            <el-button
              type="danger"
              link
              @click="deleteCustomer(scope.row._id)">
              Delete
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="No customers found" />
        </template>
      </el-table>
    </div>
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? 'Edit Customer' : 'Add Customer'"
      width="500px"
      @closed="resetForm">
      <el-form
        ref="customerFormRef"
        :model="form"
        :rules="rules"
        label-position="top">
        <el-form-item label="Customer Name" prop="name">
          <el-input
            v-model="form.name"
            placeholder="Enter customer name"/>
        </el-form-item>
        <el-form-item label="Address">
          <el-input
            v-model="form.address"
            placeholder="Enter address"/>
        </el-form-item>
        <el-form-item label="Telephone">
          <el-input
            v-model="form.telephone"
            placeholder="Enter telephone"/>
        </el-form-item>
        <el-form-item label="Status" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="Active">Active</el-radio>
            <el-radio value="Inactive">Inactive</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">
          Cancel
        </el-button>
        <el-button type="primary" @click="saveCustomer">
          Save
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
import { ref, computed, watch } from 'vue'
import { Plus, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
const customers = ref(
  JSON.parse(localStorage.getItem('customers') || '[]')
)
const search = ref('')
const dialogVisible = ref(false)
const isEdit = ref(false)
const customerFormRef = ref(null)
const form = ref({
  _id: '',
  name: '',
  address: '',
  telephone: '',
  status: '',
  branchId: ''
})
const rules = {
  name: [
    {
      required: true,
      message: 'Customer Name is required',
      trigger: ['blur', 'change']
    },
    {
      validator: (rule, value, callback) => {
        if (!value || !value.trim()) {
          callback(new Error('Please enter customer name'))
        } else {
          callback()
        }
      },
      trigger: ['blur', 'change']
    }
  ],
  status: [
    {
      required: true,
      message: 'Please select customer status',
      trigger: 'change'
    }
  ]
}
const filteredCustomers = computed(() => {
  const keyword = search.value.toLowerCase()
  return customers.value.filter(customer =>
    (customer.name || '').toLowerCase().includes(keyword) ||
    (customer.telephone || '').includes(keyword) ||
    (customer._id || '').toLowerCase().includes(keyword) ||
    (customer.branchId || '').toLowerCase().includes(keyword)
  )
})
function generateCustomerId() {
  const numbers = customers.value
    .map(customer => {
      const id = String(customer._id || '')
      return Number(id.replace('CUS', ''))
    })
    .filter(number => Number.isFinite(number))
  const nextId = Math.max(0, ...numbers) + 1
  return 'CUS' + String(nextId).padStart(3, '0')
}
function generateBranchId() {
  return 'BR001'
}
function saveCustomersToStorage() {
  localStorage.setItem(
    'customers',
    JSON.stringify(customers.value)
  )
  window.dispatchEvent(new Event('customers-updated'))
}
function openAdd() {
  isEdit.value = false
  form.value = {
    _id: generateCustomerId(),
    name: '',
    address: '',
    telephone: '',
    status: 'Active',
    branchId: generateBranchId()
  }
  dialogVisible.value = true
}
function openEdit(customer) {
  isEdit.value = true
  form.value = { ...customer }
  dialogVisible.value = true
}
function resetForm() {
  customerFormRef.value?.clearValidate()
}
async function saveCustomer() {
  if (!customerFormRef.value) return
  try {
    await customerFormRef.value.validate()
  } catch {
    return
  }
  const customerName = form.value.name.trim()
  const duplicate = customers.value.some(customer =>
    (customer.name || '').toLowerCase() === customerName.toLowerCase() &&
    customer._id !== form.value._id
  )
  if (duplicate) {
    ElMessage.error('Customer name already exists')
    return
  }
  if (isEdit.value) {
    const index = customers.value.findIndex(
      customer => customer._id === form.value._id
    )
    if (index !== -1) {
      customers.value[index] = {
        ...form.value,
        name: customerName,
        address: (form.value.address || '').trim(),
        telephone: (form.value.telephone || '').trim()
      }
    }
    ElMessage.success('Customer updated successfully')
  } else {
    customers.value.push({
      ...form.value,
      name: customerName,
      address: (form.value.address || '').trim(),
      telephone: (form.value.telephone || '').trim()
    })
    ElMessage.success('Customer added successfully')
  }
  saveCustomersToStorage()
  dialogVisible.value = false
}
function deleteCustomer(id) {
  ElMessageBox.confirm(
    'Are you sure you want to delete this customer?',
    'Warning',
    {
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  ).then(() => {
    customers.value = customers.value.filter(
      customer => customer._id !== id
    )
    saveCustomersToStorage()
    ElMessage.success('Customer deleted successfully')
  }).catch(() => {})
}
watch(
  customers,
  newCustomers => {
    localStorage.setItem(
      'customers',
      JSON.stringify(newCustomers)
    )
    window.dispatchEvent(new Event('customers-updated'))
  },
  { deep: true }
)
</script>
