<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <div>
        <p class="text-gray-500 mt-1">
          Manage products and services
        </p>
      </div>
    </div>
    <div class="bg-white p-5 rounded-xl shadow-sm mx-2">
      <div class="flex justify-between mb-5">
         <el-button type="primary" @click="openAdd">
        <el-icon><Plus /></el-icon>
        Add Item
      </el-button>
        <el-input
          v-model="search"
          placeholder="Search item..."
          clearable
          class="max-w-sm">
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-tag type="info">
          Total: {{ filteredItems.length }} Items
        </el-tag>
      </div>
      <el-table :data="filteredItems" stripe border>
        <el-table-column prop="_id" label="ID" width="130" />
        <el-table-column prop="name" label="Item Name" min-width="160" />
        <el-table-column prop="category" label="Category" min-width="130" />
        <el-table-column prop="unit" label="Unit" width="100" />
        <el-table-column label="Sale Price" width="130">
          <template #default="scope">
            {{ formatPrice(scope.row.salePrice) }}
          </template>
        </el-table-column>
        <el-table-column label="Cost" width="120">
          <template #default="scope">
            {{ formatPrice(scope.row.cost) }}
          </template>
        </el-table-column>
        <el-table-column label="Profit" width="120">
          <template #default="scope">
            <span
              :class="getProfit(scope.row) >= 0
                ? 'text-green-600 font-semibold'
                : 'text-red-600 font-semibold'">
              {{ formatPrice(getProfit(scope.row)) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="itemType" label="Type" width="120">
          <template #default="scope">
            <el-tag :type="scope.row.itemType === 'Inventory' ? 'primary' : 'warning'">
              {{ scope.row.itemType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Status" width="110">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'Active' ? 'success' : 'danger'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Action" width="150" fixed="right">
          <template #default="scope">
            <el-button type="primary" link @click="openEdit(scope.row)">
              Edit
            </el-button>
            <el-button type="danger" link @click="deleteItem(scope.row._id)">
              Delete
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="No items found" />
        </template>
      </el-table>
    </div>
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? 'Edit Item' : 'Add Item'"
      width="600px"
      destroy-on-close
      @closed="resetForm">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        status-icon>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <el-form-item label="Item Name" prop="name">
            <el-input
              v-model="form.name"
              placeholder="Enter item name"
              clearable/>
          </el-form-item>
          <el-form-item label="Category" prop="categoryId">
            <el-select
              v-model="form.categoryId"
              class="w-full"
              placeholder="Select category"
              clearable>
              <el-option
                v-for="category in categories"
                :key="category._id"
                :label="category.name"
                :value="category._id"/>
            </el-select>
          </el-form-item>
          <el-form-item label="Unit" prop="unitId">
            <el-select
              v-model="form.unitId"
              class="w-full"
              placeholder="Select unit"
              clearable>
              <el-option
                v-for="unit in units"
                :key="unit._id"
                :label="unit.name"
                :value="unit._id"/>
            </el-select>
          </el-form-item>
          <el-form-item label="Sale Price">
            <el-input-number
              v-model="form.salePrice"
              :min="0"
              :precision="2"
              :step="0.1"
              class="w-full"/>
          </el-form-item>
          <el-form-item label="Cost">
            <el-input-number
              v-model="form.cost"
              :min="0"
              :precision="2"
              :step="0.1"
              class="w-full" />
          </el-form-item>
          <el-form-item label="Item Type" prop="itemType">
            <el-select
              v-model="form.itemType"
              class="w-full"
              placeholder="Select item type"
              clearable>
              <el-option label="Inventory" value="Inventory" />
              <el-option label="Service" value="Service" />
            </el-select>
          </el-form-item>
        <el-form-item label="Status" prop="status">
  <el-radio-group v-model="form.status">
    <el-radio value="Active">
      Active
    </el-radio>
    <el-radio value="Inactive">
      Inactive
    </el-radio>
  </el-radio-group>
</el-form-item>
          <el-form-item label="Memo">
            <el-input
              v-model="form.memo"
              placeholder="Enter memo"/>
          </el-form-item>
        </div>
        <div class="bg-slate-50 rounded-lg p-4 mt-2">
          <div class="flex justify-between items-center">
            <span class="text-slate-600 font-medium">Estimated Profit</span>
            <span
              class="font-bold text-lg"
              :class="getProfit(form) >= 0 ? 'text-green-600' : 'text-red-600'">
              {{ formatPrice(getProfit(form)) }}
            </span>
          </div>
          <p class="text-xs text-gray-500 mt-1">
            Sale Price - Cost
          </p>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">
          Cancel
        </el-button>
        <el-button type="primary" @click="saveItem">
          Save
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
const defaultCategories = [
  { _id: 'CAT001', name: 'Food' },
  { _id: 'CAT002', name: 'Drink' },
  { _id: 'CAT003', name: 'Electronics' }
]
const defaultUnits = [
  { _id: 'UNT001', name: 'Piece' },
  { _id: 'UNT002', name: 'Box' },
  { _id: 'UNT003', name: 'Kg' },
  { _id: 'UNT004', name: 'Liter' },
  { _id: 'UNT005', name: 'Dozen' }
]
const categories = ref(
  JSON.parse(
    localStorage.getItem('categories') || JSON.stringify(defaultCategories)
  )
)
const units = ref(
  JSON.parse(
    localStorage.getItem('units') || JSON.stringify(defaultUnits)
  )
)
const defaultItems = [
  {
    _id: 'ITM001',
    name: 'Coca Cola',
    categoryId: 'CAT002',
    unitId: 'UNT002',
    salePrice: 12,
    cost: 10,
    itemType: 'Inventory',
    status: 'Active',
    memo: ''
  },
  {
    _id: 'ITM002',
    name: 'Notebook',
    categoryId: 'CAT001',
    unitId: 'UNT001',
    salePrice: 2,
    cost: 1,
    itemType: 'Inventory',
    status: 'Active',
    memo: ''
  }
]
const items = ref(
  JSON.parse(
    localStorage.getItem('items') || JSON.stringify(defaultItems)
  )
)
const search = ref('')
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const form = ref({
  _id: '',
  name: '',
  categoryId: '',
  unitId: '',
  salePrice: 0,
  cost: 0,
  itemType: '',
  status: '',
  memo: ''
})
const rules = {
  name: [
    {
      required: true,
      message: 'Please enter item name',
      trigger: 'blur'
    },
    {
      validator: (rule, value, callback) => {
        if (!value || !value.trim()) {
          callback(new Error('Item name cannot be empty'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  categoryId: [
    {
      required: true,
      message: 'Please select category',
      trigger: 'change'
    }
  ],
  unitId: [
    {
      required: true,
      message: 'Please select unit',
      trigger: 'change'
    }
  ],
  itemType: [
    {
      required: true,
      message: 'Please select item type',
      trigger: 'change'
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
watch(
  items,
  newItems => {
    localStorage.setItem('items', JSON.stringify(newItems))
    window.dispatchEvent(new Event('items-updated'))
  },
  { deep: true }
)
const filteredItems = computed(() => {
  return items.value
    .map(item => ({
      ...item,
      category: categories.value.find(
        category => category._id === item.categoryId
      )?.name || '-',
      unit: units.value.find(
        unit => unit._id === item.unitId
      )?.name || '-'
    }))
    .filter(item =>
      [
        item.name,
        item.category,
        item.unit,
        item._id
      ].some(value =>
        String(value || '').toLowerCase().includes(search.value.toLowerCase())
      )
    )
})
function formatPrice(value) {
  return '$' + Number(value || 0).toFixed(2)
}
function getProfit(item) {
  return Number(item.salePrice || 0) - Number(item.cost || 0)
}
function loadCategoriesAndUnits() {
  categories.value = JSON.parse(
    localStorage.getItem('categories') || JSON.stringify(defaultCategories)
  )
  units.value = JSON.parse(
    localStorage.getItem('units') || JSON.stringify(defaultUnits)
  )
}
function handleStorageChange(event) {
  if (event.key === 'categories' || event.key === 'units') {
    loadCategoriesAndUnits()
  }
}
function generateItemId() {
  const numbers = items.value
    .map(item => Number(String(item._id).replace('ITM', '')))
    .filter(number => Number.isFinite(number))
  const nextId = Math.max(0, ...numbers) + 1
  return 'ITM' + String(nextId).padStart(3, '0')
}
function openAdd() {
  isEdit.value = false
  form.value = {
    _id: '',
    name: '',
    categoryId: '',
    unitId: '',
    salePrice: 0,
    cost: 0,
    itemType: '',
    status: '',
    memo: ''
  }
  dialogVisible.value = true
}
function openEdit(item) {
  isEdit.value = true 
 form.value = {
    ...item
  }
  dialogVisible.value = true
}
function resetForm() {
  formRef.value?.clearValidate()
}
async function saveItem() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    const name = form.value.name.trim()
    if (form.value.salePrice < 0 || form.value.cost < 0) {
      ElMessage.warning('Price and cost cannot be negative')
      return
    }
    const duplicate = items.value.some(item =>
      item.name.toLowerCase() === name.toLowerCase() &&
      item._id !== form.value._id
    )
    if (duplicate) {
      ElMessage.error('Item name already exists')
      return
    }
    if (isEdit.value) {
      const index = items.value.findIndex(
        item => item._id === form.value._id
      )
      if (index !== -1) {
        items.value[index] = {
          ...form.value,
          name
        }
      }
      ElMessage.success('Item updated successfully')
    } else {
      items.value.push({
        ...form.value,
        _id: generateItemId(),
        name
      })
      ElMessage.success('Item added successfully')
    }
    dialogVisible.value = false
  } catch {
    return
  }
}
function deleteItem(id) {
  ElMessageBox.confirm(
    'Are you sure you want to delete this item?',
    'Warning',
    {
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  ).then(() => {
    items.value = items.value.filter(item => item._id !== id)
    ElMessage.success('Item deleted successfully')
  }).catch(() => {})
}
onMounted(() => {
  window.addEventListener('storage', handleStorageChange)
  window.addEventListener('categories-updated', loadCategoriesAndUnits)
  window.addEventListener('units-updated', loadCategoriesAndUnits)
})
onUnmounted(() => {
  window.removeEventListener('storage', handleStorageChange)
  window.removeEventListener('categories-updated', loadCategoriesAndUnits)
  window.removeEventListener('units-updated', loadCategoriesAndUnits)
})
</script>
