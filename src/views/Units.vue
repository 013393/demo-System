<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
      <div>
        <p class="text-gray-500 mt-1">
          Manage product units
        </p>
      </div>
    </div>
    <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mx-2">
      <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <el-button type="primary" size="large" @click="openAdd">
        <el-icon class="mr-1"><Plus /></el-icon>
        Add Unit
      </el-button>
        <el-input
          v-model="search"
          placeholder="Search unit..."
          clearable
          size="large"
          class="!w-full sm:!w-80">
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <div class="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-semibold">
          Total: {{ filteredUnits.length }} Units
        </div>
      </div>
      <el-table
        :data="filteredUnits"
        stripe
        border
        class="w-full"
        :header-cell-style="{
          background: '#f8fafc',
          color: '#334155',
          fontWeight: 'bold',
          height: '55px'
        }"
        :cell-style="{
          height: '60px',
          color: '#475569'
        }">
        <el-table-column
          prop="_id"
          label="Unit ID"
          min-width="180"
          align="center"/>
        <el-table-column
          prop="name"
          label="Unit Name"
          min-width="280">
          <template #default="scope">
            <span class="font-semibold text-slate-800">
              {{ scope.row.name }}
            </span>
          </template>
        </el-table-column>
        <el-table-column
          label="Action"
          width="200"
          align="center"
          fixed="right">
          <template #default="scope">
            <div class="flex justify-center items-center gap-2">
              <el-button
                type="primary"
                plain
                size="default"
                @click="openEdit(scope.row)">
                <el-icon class="mr-1"><Edit /></el-icon>
                Edit
              </el-button>
              <el-button
                type="danger"
                plain
                size="default"
                @click="deleteUnit(scope.row._id)">
                <el-icon class="mr-1"><Delete /></el-icon>
                Delete
              </el-button>
            </div>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="No units found" />
        </template>
      </el-table>
    </div>
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? 'Edit Unit' : 'Add New Unit'"
      width="480px"
      destroy-on-close
      center
      @closed="resetForm">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        status-icon>
        <el-form-item label="Unit Name" prop="name">
          <el-input
            v-model="form.name"
            placeholder="Enter unit name"
            size="large"
            clearable/>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button size="large" @click="dialogVisible = false">
            Cancel
          </el-button>
          <el-button type="primary" size="large" @click="saveUnit">
            Save Unit
          </el-button>
        </div>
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
  Edit,
  Delete
} from '@element-plus/icons-vue'
const defaultUnits = [
  { _id: 'UNT001', name: 'Piece' },
  { _id: 'UNT002', name: 'Box' },
  { _id: 'UNT003', name: 'Kg' },
  { _id: 'UNT004', name: 'Liter' },
  { _id: 'UNT005', name: 'Dozen' }
]
const savedUnits = localStorage.getItem('units')
const units = ref(
  savedUnits ? JSON.parse(savedUnits) : defaultUnits
)
const search = ref('')
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const form = ref({
  _id: '',
  name: ''
})
const rules = {
  name: [
    {
      required: true,
      message: 'Please enter unit name',
      trigger: 'blur'
    },
    {
      validator: (rule, value, callback) => {
        if (!value || !value.trim()) {
          callback(new Error('Unit name cannot be empty'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}
watch(
  units,
  newUnits => {
    localStorage.setItem('units', JSON.stringify(newUnits))
    window.dispatchEvent(new Event('units-updated'))
  },
  { deep: true }
)
const filteredUnits = computed(() => {
  return units.value.filter(unit =>
    unit.name.toLowerCase().includes(search.value.toLowerCase())
  )
})
function generateUnitId() {
  const numbers = units.value
    .map(unit => Number(String(unit._id).replace('UNT', '')))
    .filter(number => Number.isFinite(number))
  const nextId = Math.max(0, ...numbers) + 1
  return 'UNT' + String(nextId).padStart(3, '0')
}
function openAdd() {
  isEdit.value = false

  form.value = {
    _id: '',
    name: ''
  }

  dialogVisible.value = true
}
function openEdit(unit) {
  isEdit.value = true
  form.value = { ...unit }
  dialogVisible.value = true
}
function resetForm() {
  formRef.value?.clearValidate()
}
async function saveUnit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    const name = form.value.name.trim()
    const duplicate = units.value.some(unit =>
      unit.name.toLowerCase() === name.toLowerCase() &&
      unit._id !== form.value._id
    )
    if (duplicate) {
      ElMessage.error('Unit name already exists')
      return
    }
    if (isEdit.value) {
      const index = units.value.findIndex(
        unit => unit._id === form.value._id
      )
      if (index !== -1) {
        units.value[index].name = name
      }
      ElMessage.success('Unit updated successfully')
    } else {
      units.value.push({
        _id: generateUnitId(),
        name
      })
      ElMessage.success('Unit added successfully')
    }
    dialogVisible.value = false
  } catch {
    return
  }
}
function deleteUnit(id) {
  ElMessageBox.confirm(
    'Are you sure you want to delete this unit?',
    'Warning',
    {
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  ).then(() => {
    units.value = units.value.filter(unit => unit._id !== id)
    ElMessage.success('Unit deleted successfully')
  }).catch(() => {})
}
</script>
