<template>
  <div class="space-y-6">
    <div>
      <p class="text-gray-500 mt-1">
        Manage your product categories
      </p>
    </div>
  <div class="bg-white px-4 py-5 rounded-xl shadow-sm  mx-2">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <el-button type="primary" @click="openAdd">
          <el-icon><Plus /></el-icon>
          Add Category
        </el-button>
        <div class="flex flex-col sm:flex-row sm:items-center gap-3">
          <el-input
            v-model="search"
            placeholder="Search category..."
            clearable
            class="w-full sm:!w-80">
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>

          <el-tag type="info" class="!h-8 !px-3">
            Total: {{ filteredCategories.length }} Categories
          </el-tag>
        </div>

      </div>

      <el-table
        :data="filteredCategories"
        stripe
        border
        class="w-full"
      >
        <el-table-column
          prop="_id"
          label="ID"
          width="150"
        />

        <el-table-column
          prop="name"
          label="Category Name"
          min-width="200"
        />

        <el-table-column
          label="Action"
          width="180"
          fixed="right"
        >
          <template #default="scope">
            <el-button
              type="primary"
              link
              @click="openEdit(scope.row)"
            >
              Edit
            </el-button>

            <el-button
              type="danger"
              link
              @click="deleteCategory(scope.row._id)"
            >
              Delete
            </el-button>
          </template>
        </el-table-column>

        <template #empty>
          <el-empty description="No categories found" />
        </template>
      </el-table>
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? 'Edit Category' : 'Add Category'"
      width="450px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        status-icon
      >
        <el-form-item
          label="Category Name"
          prop="name"
        >
          <el-input
            v-model="form.name"
            placeholder="Enter category name"
            clearable
            @keyup.enter="saveCategory"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">
          Cancel
        </el-button>

        <el-button
          type="primary"
          @click="saveCategory"
        >
          Save
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'

const categories = ref(
  JSON.parse(localStorage.getItem('categories') || '[]')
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
      message: 'Please enter category name',
      trigger: 'blur'
    },
    {
      validator: (rule, value, callback) => {
        if (!value || !value.trim()) {
          callback(new Error('Category name cannot be empty'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

watch(
  categories,
  newCategories => {
    localStorage.setItem(
      'categories',
      JSON.stringify(newCategories)
    )

    window.dispatchEvent(
      new Event('categories-updated')
    )
  },
  { deep: true }
)

const filteredCategories = computed(() => {
  return categories.value.filter(category =>
    String(category.name || '')
      .toLowerCase()
      .includes(search.value.toLowerCase().trim())
  )
})

function openAdd() {
  isEdit.value = false

  form.value = {
    _id: '',
    name: ''
  }

  dialogVisible.value = true
}

function openEdit(category) {
  isEdit.value = true

  form.value = {
    ...category
  }

  dialogVisible.value = true
}

function resetForm() {
  form.value = {
    _id: '',
    name: ''
  }

  formRef.value?.clearValidate()
}

async function saveCategory() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    const name = form.value.name.trim()

    const duplicate = categories.value.some(category =>
      String(category.name).toLowerCase() === name.toLowerCase() &&
      String(category._id) !== String(form.value._id)
    )

    if (duplicate) {
      ElMessage.error('Category name already exists')
      return
    }

    if (isEdit.value) {
      const index = categories.value.findIndex(
        category =>
          String(category._id) === String(form.value._id)
      )

      if (index !== -1) {
        categories.value[index].name = name
      }

      ElMessage.success('Category updated successfully')
    } else {
      const usedIds = categories.value.map(
        category => Number(category._id)
      )

      let newId = 1

      while (usedIds.includes(newId)) {
        newId++
      }

      categories.value.push({
        _id: newId,
        name
      })

      ElMessage.success('Category added successfully')
    }

    dialogVisible.value = false
  } catch {
    return
  }
}

function deleteCategory(id) {
  ElMessageBox.confirm(
    'Are you sure you want to delete this category?',
    'Warning',
    {
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  )
    .then(() => {
      categories.value = categories.value.filter(
        category =>
          String(category._id) !== String(id)
      )

      ElMessage.success('Category deleted successfully')
    })
    .catch(() => {})
}
</script>
