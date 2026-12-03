<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <div>
        <p class="text-gray-500 mt-1">
          Manage your employees
        </p>
      </div>
      <el-button type="primary" @click="openAdd">
        <el-icon class="mr-1"><Plus /></el-icon>
        Add Employee
      </el-button>
    </div>
    <div class="bg-white p-5 rounded-xl shadow-sm">
      <div class="flex justify-between items-center mb-5">
        <el-input
          v-model="search"
          placeholder="Search employee..."
          clearable
          class="max-w-sm">
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-tag type="info">
          <el-icon class="mr-1"><User /></el-icon>
          Total: {{ filteredEmployees.length }} Employees
        </el-tag>
      </div>
      <el-table :data="filteredEmployees" stripe border>
        <el-table-column prop="_id" label="ID" width="100">
          <template #default="scope">
            <span class="font-medium text-slate-600">
              {{ scope.row._id }}
            </span>
          </template>
        </el-table-column>
        <el-table-column
          prop="name"
          label="Employee Name"
          min-width="180" >
          <template #default="scope">
            <div class="flex items-center gap-2">
              <el-avatar :size="30" class="bg-blue-100 text-blue-600">
                <el-icon><User /></el-icon>
              </el-avatar>
              <span class="font-medium text-slate-700">
                {{ scope.row.name }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="Telephone"
          min-width="150">
          <template #default="scope">
            <div class="flex items-center gap-2 text-slate-600">
              <el-icon class="text-blue-500">
                <Phone />
              </el-icon>
              {{ scope.row.telephone || '-' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="Branch ID"
          min-width="130">
          <template #default="scope">
            <div class="flex items-center gap-2 text-slate-600">
              <el-icon class="text-orange-500">
                <OfficeBuilding />
              </el-icon>
              {{ scope.row.branchId || '-' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="Status" width="120">
          <template #default="scope">
            <el-tag
              :type="scope.row.status === 'Active' ? 'success' : 'danger'"
              effect="light">
              <el-icon class="mr-1">
                <component
                  :is="scope.row.status === 'Active' ? CircleCheck : CircleClose"/>
              </el-icon>
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          label="Action"
          width="180"
          fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              link
              @click="openEdit(scope.row)">
              <el-icon class="mr-1"><Edit /></el-icon>
              Edit
            </el-button>
            <el-button
              type="danger"
              link
              @click="deleteEmployee(scope.row._id)">
              <el-icon class="mr-1"><Delete /></el-icon>
              Delete
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="No employees found">
            <el-icon :size="40" class="text-slate-400">
              <User />
            </el-icon>
          </el-empty>
        </template>
      </el-table>
    </div>
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? 'Edit Employee' : 'Add Employee'"
      width="500px"
      @closed="resetForm">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        status-icon>
        <el-form-item label="Employee Name" prop="name">
          <el-input
            v-model="form.name"
            placeholder="Enter employee name"
            clearable>
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="Telephone">
          <el-input
            v-model="form.telephone"
            placeholder="Enter telephone (Optional)"
            clearable>
            <template #prefix>
              <el-icon><Phone /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="Status" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="Active">
              <el-icon class="text-green-600 mr-1">
                <CircleCheck />
              </el-icon>
              Active
            </el-radio>
            <el-radio value="Inactive">
              <el-icon class="text-red-500 mr-1">
                <CircleClose />
              </el-icon>
              Inactive
            </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">
          <el-icon class="mr-1"><Close /></el-icon>
          Cancel
        </el-button>
        <el-button type="primary" @click="saveEmployee">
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
import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Search,
  User,
  Phone,
  OfficeBuilding,
  Edit,
  Delete,
  CircleCheck,
  CircleClose,
  Close,
  Check
} from '@element-plus/icons-vue'
const employees = ref(
  JSON.parse(localStorage.getItem('employees') || '[]')
)
const search = ref('')
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const form = ref({
  _id: null,
  name: '',
  telephone: '',
  status: '',
  branchId: 1
})
const rules = {
  name: [
    {
      required: true,
      message: 'Employee Name is required',
      trigger: ['blur', 'change']
    },
    {
      validator: (rule, value, callback) => {
        if (!value || !value.trim()) {
          callback(new Error('Please enter employee name'))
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
      message: 'Please select employee status',
      trigger: 'change'
    }
  ]
}
const filteredEmployees = computed(() => {
  const keyword = search.value.toLowerCase()
  return employees.value.filter(employee =>
    (employee.name || '').toLowerCase().includes(keyword) ||
    (employee.telephone || '').includes(keyword) ||
    String(employee._id).includes(keyword) ||
    String(employee.branchId || '').toLowerCase().includes(keyword)
  )
})
watch(
  employees,
  newEmployees => {
    localStorage.setItem(
      'employees',
      JSON.stringify(newEmployees)
    )
    window.dispatchEvent(new Event('employees-updated'))
  },
  { deep: true }
)
function generateEmployeeId() {
  if (!employees.value.length) {
    return 1
  }
  return Math.max(
    ...employees.value.map(employee => Number(employee._id) || 0)
  ) + 1
}
function resetForm() {
  form.value = {
    _id: null,
    name: '',
    telephone: '',
    status: '',
    branchId: 1
  }
  formRef.value?.clearValidate()
}
function openAdd() {
  isEdit.value = false
  form.value = {
    _id: generateEmployeeId(),
    name: '',
    telephone: '',
    status: '',
    branchId: 1
  }
  dialogVisible.value = true
}
function openEdit(employee) {
  isEdit.value = true
  form.value = {
    ...employee,
    telephone: employee.telephone || '',
    status: employee.status || '',
    branchId: employee.branchId ?? 1
  }
  dialogVisible.value = true
}
async function saveEmployee() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    const employeeName = form.value.name.trim()
    const duplicate = employees.value.some(employee =>
      (employee.name || '').toLowerCase() === employeeName.toLowerCase() &&
      String(employee._id) !== String(form.value._id)
    )
    if (duplicate) {
      ElMessage.error('Employee name already exists!')
      return
    }
    if (isEdit.value) {
      const index = employees.value.findIndex(
        employee => String(employee._id) === String(form.value._id)
      )
      if (index !== -1) {
        employees.value[index] = {
          ...form.value,
          name: employeeName,
          telephone: (form.value.telephone || '').trim()
        }
      }
      ElMessage.success('Employee updated successfully')
    } else {
      employees.value.push({
        ...form.value,
        name: employeeName,
        telephone: (form.value.telephone || '').trim()
      })
      ElMessage.success('Employee added successfully')
    }
    dialogVisible.value = false
  } catch (error) {
    if (error && typeof error === 'object' && error.name !== 'Error') {
      console.error(error)
    }
  }
}
function deleteEmployee(id) {
  ElMessageBox.confirm(
    'Are you sure you want to delete this employee?',
    'Warning',
    {
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  )
    .then(() => {
      employees.value = employees.value.filter(
        employee => String(employee._id) !== String(id)
      )

      ElMessage.success('Employee deleted successfully')
    })
    .catch(() => {})
}
</script>
