<template>
  <div class="space-y-6 pb-8">
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <p class="text-sm text-slate-500 mt-1">
          Manage your vendors and suppliers
        </p>
      </div>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mx-2">
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div class="flex justify-between items-center">
          <div>
            <p class="text-sm text-slate-500 font-medium">Total Vendors</p>
            <h2 class="text-3xl font-bold text-slate-800 mt-2">
              {{ vendors.length }}
            </h2>
            <p class="text-xs text-slate-400 mt-2">
              All registered vendors
            </p>
          </div>
          <div class="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center">
            <el-icon :size="27" class="text-blue-600">
              <OfficeBuilding />
            </el-icon>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div class="flex justify-between items-center">
          <div>
            <p class="text-sm text-slate-500 font-medium">Active Vendors</p>
            <h2 class="text-3xl font-bold text-green-600 mt-2">
              {{ activeVendors }}
            </h2>
            <p class="text-xs text-slate-400 mt-2">
              Currently active vendors
            </p>
          </div>
          <div class="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center">
            <el-icon :size="27" class="text-green-600">
              <CircleCheck />
            </el-icon>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div class="flex justify-between items-center">
          <div>
            <p class="text-sm text-slate-500 font-medium">Inactive Vendors</p>
            <h2 class="text-3xl font-bold text-red-500 mt-2">
              {{ inactiveVendors }}
            </h2>
            <p class="text-xs text-slate-400 mt-2">
              Currently inactive vendors
            </p>
          </div>
          <div class="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center">
            <el-icon :size="27" class="text-red-500">
              <CircleClose />
            </el-icon>
          </div>
        </div>
      </div>
    </div>
    <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mx-2">
      <div class="p-5 border-b border-slate-100">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 class="text-lg font-bold text-slate-800">
              Vendor List
            </h2>
            <p class="text-sm text-slate-500 mt-1">
              View and manage all vendors
            </p>
          </div>
          <div class="w-full md:w-80">
            <el-input
              v-model="searchQuery"
              placeholder="Search vendor..."
              clearable
              size="large">
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
            
          </div>
           <el-button type="primary" size="large" @click="openAddDialog">
        <el-icon class="mr-1"><Plus /></el-icon>
        Add Vendor
      </el-button>
        </div>
      </div>
      <el-table
        :data="filteredVendors"
        style="width: 100%"
        stripe
        v-loading="loading">
        <el-table-column label="No." width="70" align="center">
          <template #default="scope">
            {{ scope.$index + 1 }}
          </template>
        </el-table-column>
        <el-table-column prop="_id" label="Vendor ID" min-width="120">
          <template #default="scope">
            <span class="font-semibold text-blue-600">
              {{ scope.row._id }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="Vendor Name" min-width="160">
          <template #default="scope">
            <div class="flex items-center gap-2">
              <div class="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                <el-icon class="text-blue-600">
                  <OfficeBuilding />
                </el-icon>
              </div>
              <span class="font-medium text-slate-700">
                {{ scope.row.name }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="address" label="Address" min-width="170">
          <template #default="scope">
            {{ scope.row.address || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="telephone" label="Telephone" min-width="130">
          <template #default="scope">
            {{ scope.row.telephone || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="branchId" label="Branch ID" width="110">
          <template #default="scope">
            <el-tag type="info" effect="light">
              {{ scope.row.branchId }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Status" width="120">
          <template #default="scope">
            <el-tag
              :type="scope.row.status === 'Active' ? 'success' : 'danger'"
              effect="light"
              round>
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Actions" width="125" fixed="right" align="center">
          <template #default="scope">
            <div class="flex items-center justify-center gap-2">
              <el-tooltip content="Edit Vendor" placement="top">
                <el-button
                  type="primary"
                  circle
                  plain
                  size="small"
                  @click="openEditDialog(scope.row)">
                  <el-icon><Edit /></el-icon>
                </el-button>
              </el-tooltip>
              <el-tooltip content="Delete Vendor" placement="top">
                <el-button
                  type="danger"
                  circle
                  plain
                  size="small"
                  @click="deleteVendor(scope.row)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="No vendors found" />
        </template>
      </el-table>
    </div>
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? 'Edit Vendor' : 'Add New Vendor'"
      width="550px"
      destroy-on-close
      @closed="resetForm">
      <el-form
        ref="vendorFormRef"
        :model="form"
        :rules="rules"
        label-position="top"
        @submit.prevent>
        <div v-if="isEdit" class="mb-4">
          <el-form-item label="Vendor ID">
            <el-input :model-value="form._id" disabled>
              <template #prefix>
                <el-icon><Tickets /></el-icon>
              </template>
            </el-input>
          </el-form-item>
        </div>
        <el-form-item label="Vendor Name" prop="name">
          <el-input
            v-model="form.name"
            placeholder="Enter vendor name"
            size="large"
            maxlength="100"
            show-word-limit>
            <template #prefix>
              <el-icon><OfficeBuilding /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="Address" prop="address">
          <el-input
            v-model="form.address"
            placeholder="Enter address (optional)"
            size="large"
            maxlength="200">
            <template #prefix>
              <el-icon><Location /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="Telephone" prop="telephone">
          <el-input
            v-model="form.telephone"
            placeholder="Enter telephone (optional)"
            size="large"
            maxlength="30">
            <template #prefix>
              <el-icon><Phone /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="Status" prop="status">
          <el-radio-group v-model="form.status" class="flex gap-6">
            <el-radio value="Active">
              <span class="text-green-600 font-medium">Active</span>
            </el-radio>
            <el-radio value="Inactive">
              <span class="text-red-500 font-medium">Inactive</span>
            </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button @click="dialogVisible = false">
            <el-icon class="mr-1"><Close /></el-icon>
            Cancel
          </el-button>

          <el-button type="primary" @click="saveVendor" :loading="saving">
            <el-icon class="mr-1"><Check /></el-icon>
            {{ isEdit ? 'Update Vendor' : 'Save Vendor' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Search,
  Edit,
  Delete,
  OfficeBuilding,
  CircleCheck,
  CircleClose,
  Location,
  Phone,
  Close,
  Check,
  Tickets
} from '@element-plus/icons-vue'
const STORAGE_KEY = 'vendors'
const DEFAULT_BRANCH_ID = 'BR001'
const vendors = ref([])
const searchQuery = ref('')
const dialogVisible = ref(false)
const isEdit = ref(false)
const loading = ref(false)
const saving = ref(false)
const vendorFormRef = ref(null)
const emptyForm = () => ({
  _id: '',
  name: '',
  address: '',
  telephone: '',
  status: '',
  branchId: DEFAULT_BRANCH_ID
})
const form = ref(emptyForm())
const rules = {
  name: [
    {
      required: true,
      message: 'Please enter vendor name',
      trigger: 'blur'
    },
    {
      min: 2,
      message: 'Vendor name must be at least 2 characters',
      trigger: 'blur'
    }
  ],
  status: [
    {
      required: true,
      message: 'Please select status',
      trigger: 'change'
    }
  ]
}
const activeVendors = computed(() =>
  vendors.value.filter(v => v.status === 'Active').length
)
const inactiveVendors = computed(() =>
  vendors.value.filter(v => v.status === 'Inactive').length
)
const filteredVendors = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()
  if (!keyword) return vendors.value
  return vendors.value.filter(vendor =>
    String(vendor._id || '').toLowerCase().includes(keyword) ||
    String(vendor.name || '').toLowerCase().includes(keyword) ||
    String(vendor.address || '').toLowerCase().includes(keyword) ||
    String(vendor.telephone || '').toLowerCase().includes(keyword) ||
    String(vendor.status || '').toLowerCase().includes(keyword) ||
    String(vendor.branchId || '').toLowerCase().includes(keyword)
  )
})
function loadVendors() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    vendors.value = Array.isArray(data)
      ? data.map(vendor => ({
          ...vendor,
          branchId: DEFAULT_BRANCH_ID
        }))
      : []
  } catch {
    vendors.value = []
  }
}
function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(vendors.value))
}
function generateVendorId() {
  const maxNumber = vendors.value.reduce((max, vendor) => {
    const match = String(vendor._id || '').match(/^VEN(\d+)$/)
    const number = match ? Number(match[1]) : 0
    return Math.max(max, number)
  }, 0)
  return `VEN${String(maxNumber + 1).padStart(3, '0')}`
}
function openAddDialog() {
  isEdit.value = false
  form.value = emptyForm()
  form.value._id = generateVendorId()
  form.value.branchId = DEFAULT_BRANCH_ID
  dialogVisible.value = true
}
function openEditDialog(vendor) {
  isEdit.value = true
  form.value = {
    _id: vendor._id,
    name: vendor.name || '',
    address: vendor.address || '',
    telephone: vendor.telephone || '',
    status: vendor.status || '',
    branchId: DEFAULT_BRANCH_ID
  }
  dialogVisible.value = true
}
function resetForm() {
  form.value = emptyForm()
  vendorFormRef.value?.clearValidate()
}
async function saveVendor() {
  if (!vendorFormRef.value) return
  try {
    await vendorFormRef.value.validate()
  } catch {
    return
  }
  const vendorName = form.value.name.trim()
  const duplicate = vendors.value.some(vendor =>
    String(vendor.name || '').trim().toLowerCase() === vendorName.toLowerCase() &&
    vendor._id !== form.value._id
  )
  if (duplicate) {
    ElMessage.error('Vendor name already exists')
    return
  }
  saving.value = true
  try {
    const vendorData = {
      _id: isEdit.value ? form.value._id : generateVendorId(),
      name: vendorName,
      address: form.value.address.trim(),
      telephone: form.value.telephone.trim(),
      status: form.value.status,
      branchId: DEFAULT_BRANCH_ID
    }
    if (isEdit.value) {
      const index = vendors.value.findIndex(
        vendor => vendor._id === form.value._id
      )
      if (index !== -1) {
        vendors.value[index] = vendorData
      }
      ElMessage.success('Vendor updated successfully')
    } else {
      vendors.value.push(vendorData)
      ElMessage.success('Vendor added successfully')
    }
    saveToStorage()
    window.dispatchEvent(new Event('vendors-updated'))
    dialogVisible.value = false
  } finally {
    saving.value = false
  }
}
async function deleteVendor(vendor) {
  try {
    await ElMessageBox.confirm(
      `Are you sure you want to delete "${vendor.name}"?`,
      'Delete Vendor',
      {
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
        type: 'warning',
        confirmButtonClass: 'el-button--danger'
      }
    )
    vendors.value = vendors.value.filter(
      item => item._id !== vendor._id
    )
    saveToStorage()
    window.dispatchEvent(new Event('vendors-updated'))
    ElMessage.success('Vendor deleted successfully')
  } catch {
  }
}
watch(
  vendors,
  () => {
    saveToStorage()
  },
  { deep: true }
)
function handleStorage(event) {
  if (!event.key || event.key === STORAGE_KEY) {
    loadVendors()
  }
}
onMounted(() => {
  loadVendors()
  window.addEventListener('storage', handleStorage)
})
onUnmounted(() => {
  window.removeEventListener('storage', handleStorage)
})
</script>
<style scoped>
:deep(.el-table th.el-table__cell) {
  background-color:white;
  color: mediumslateblue;
  font-weight: 600;
}
:deep(.el-table td.el-table__cell) {
  padding-top: 13px;
  padding-bottom: 13px;
}
:deep(.el-dialog) {
  border-radius: 16px;
  overflow: hidden;
}
:deep(.el-dialog__header) {
  border-bottom: 1px solid white;
  margin-right: 0;
  padding: 20px;
}
:deep(.el-dialog__body) {
  padding: 20px;
}
:deep(.el-dialog__footer) {
  border-top: 1px solid white;
  padding: 15px 20px;
}
:deep(.el-form-item__label) {
  font-weight: 600;
  color: mediumslateblue;
}
:deep(.el-radio__label) {
  font-size: 14px;
}
</style>
