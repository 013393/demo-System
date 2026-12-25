<template>
  <div class="space-y-6 pb-8 mx-2">
    <el-form
      ref="settingsForm"
      :model="settings"
      :rules="rules"
      label-position="top"
      status-icon>
      <el-card shadow="never" class="!rounded-2xl">
        <template #header>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <el-icon :size="22" class="text-blue-600"><Monitor /></el-icon>
            </div>
            <div>
              <h2 class="font-bold text-slate-800">General Settings</h2>
              <p class="text-xs text-slate-400">Basic system information</p>
            </div>
          </div>
        </template>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <el-form-item label="System Name" prop="systemName">
            <el-input
              v-model="settings.systemName"
              placeholder="Enter system name"
              clearable/>
          </el-form-item>
          <el-form-item label="Shop Name" prop="shopName">
            <el-input
              v-model="settings.shopName"
              placeholder="Enter shop name"
              clearable/>
          </el-form-item>
          <el-form-item label="Email">
            <el-input
              v-model="settings.email"
              placeholder="Enter email"
              clearable/>
          </el-form-item>
          <el-form-item label="Phone Number">
            <el-input
              v-model="settings.phone"
              placeholder="Enter phone number"
              clearable
            />
          </el-form-item>

          <el-form-item label="Address" class="md:col-span-2">
            <el-input
              v-model="settings.address"
              type="textarea"
              :rows="3"
              placeholder="Enter shop address" />
          </el-form-item>
        </div>
      </el-card>
      <el-card shadow="never" class="!rounded-2xl mt-6">
        <template #header>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
              <el-icon :size="22" class="text-green-600"><Money /></el-icon>
            </div>
            <div>
              <h2 class="font-bold text-slate-800">Currency Settings</h2>
              <p class="text-xs text-slate-400">Choose your business currency</p>
            </div>
          </div>
        </template>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <el-form-item label="Default Currency" prop="currency">
            <el-select
              v-model="settings.currency"
              placeholder="Select currency"
              class="w-full">
              <el-option label="USD - US Dollar ($)" value="USD" />
              <el-option label="KHR - Cambodian Riel (៛)" value="KHR" />
            </el-select>
          </el-form-item>
          <el-form-item label="Currency Symbol">
            <el-input :model-value="currencySymbol" disabled />
          </el-form-item>
        </div>
      </el-card>
      <el-card shadow="never" class="!rounded-2xl mt-6">
        <template #header>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
              <el-icon :size="22" class="text-purple-600"><User /></el-icon>
            </div>
            <div>
              <h2 class="font-bold text-slate-800">User Settings</h2>
              <p class="text-xs text-slate-400">Administrator information</p>
            </div>
          </div>
        </template>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <el-form-item label="Username" prop="username">
            <el-input
              v-model="settings.username"
              placeholder="Enter username"
              clearable/>
          </el-form-item>
          <el-form-item label="Role" prop="role">
            <el-select
              v-model="settings.role"
              placeholder="Select role"
              class="w-full">
              <el-option label="Admin" value="Admin" />
              <el-option label="Manager" value="Manager" />
              <el-option label="Employee" value="Employee" />
            </el-select>
          </el-form-item>
        </div>
      </el-card>
      <el-card shadow="never" class="!rounded-2xl mt-6">
        <template #header>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center">
              <el-icon :size="22" class="text-orange-600"><Operation /></el-icon>
            </div>
            <div>
              <h2 class="font-bold text-slate-800">Inventory Settings</h2>
              <p class="text-xs text-slate-400">Configure stock preferences</p>
            </div>
          </div>
        </template>
        <div class="space-y-5">
          <div class="flex items-center justify-between gap-4">
            <div>
              <p class="font-medium text-slate-700">Automatic Stock Management</p>
              <p class="text-xs text-slate-400">
                Automatically update stock after sales
              </p>
            </div>
            <el-switch v-model="settings.autoStock" />
          </div>
          <el-divider />
          <div class="flex items-center justify-between gap-4">
            <div>
              <p class="font-medium text-slate-700">Low Stock Alert</p>
              <p class="text-xs text-slate-400">
                Enable notifications when stock is low
              </p>
            </div>
            <el-switch v-model="settings.lowStockAlert" />
          </div>
          <el-divider />
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <el-form-item label="Low Stock Quantity" prop="lowStockQuantity">
              <el-input-number
                v-model="settings.lowStockQuantity"
                :min="1"
                :max="10000"
                class="!w-full"/>
            </el-form-item>
          </div>
        </div>
      </el-card>
    </el-form>
    <el-card shadow="never" class="!rounded-2xl">
      <template #header>
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
            <el-icon :size="22" class="text-slate-600"><Monitor /></el-icon>
          </div>
          <div>
            <h2 class="font-bold text-slate-800">Backup & Restore</h2>
            <p class="text-xs text-slate-400">Manage your settings backup</p>
          </div>
        </div>
      </template>
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p class="font-medium text-slate-700">Export Settings</p>
          <p class="text-xs text-slate-400 mt-1">
            Download your settings as a JSON file
          </p>
        </div>
        <el-button type="primary" plain @click="exportSettings">
          <el-icon class="mr-1"><Download /></el-icon>
          Export
        </el-button>
      </div>
      <el-divider />
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p class="font-medium text-slate-700">Import Settings</p>
          <p class="text-xs text-slate-400 mt-1">
            Restore settings from a JSON file
          </p>
        </div>
        <el-upload
          accept=".json,application/json"
          :auto-upload="false"
          :show-file-list="false"
          :on-change="importSettings" >
          <el-button type="success" plain>
            <el-icon class="mr-1"><Upload /></el-icon>
            Import
          </el-button>
        </el-upload>
      </div>
    </el-card>
    <div class="flex flex-wrap justify-end gap-3">
      <el-button size="large" @click="resetSettings">
        <el-icon class="mr-1"><Refresh /></el-icon>
        Reset
      </el-button>
      <el-button type="primary" size="large" @click="saveSettings">
        <el-icon class="mr-1"><Check /></el-icon>
        Save Settings
      </el-button>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Setting,
  Monitor,
  Money,
  User,
  Operation,
  Download,
  Upload,
  Refresh,
  Check
} from '@element-plus/icons-vue'

const settingsForm = ref(null)

const defaultSettings = {
  systemName: 'Sale Mini Management System',
  shopName: 'Sale Mini',
  email: '',
  phone: '',
  address: '',
  currency: 'USD',
  username: 'Administrator',
  role: 'Admin',
  autoStock: true,
  lowStockAlert: true,
  lowStockQuantity: 10
}

const settings = ref({ ...defaultSettings })

const rules = {
  systemName: [
    {
      required: true,
      whitespace: true,
      message: 'System Name is required',
      trigger: 'blur'
    }
  ],
  shopName: [
    {
      required: true,
      whitespace: true,
      message: 'Shop Name is required',
      trigger: 'blur'
    }
  ],
  currency: [
    {
      required: true,
      message: 'Please select Currency',
      trigger: 'change'
    }
  ],
  username: [
    {
      required: true,
      whitespace: true,
      message: 'Username is required',
      trigger: 'blur'
    }
  ],
  role: [
    {
      required: true,
      message: 'Please select Role',
      trigger: 'change'
    }
  ],
  lowStockQuantity: [
    {
      required: true,
      type: 'number',
      min: 1,
      message: 'Quantity must be at least 1',
      trigger: 'change'
    }
  ]
}

const currencySymbol = computed(() => {
  return settings.value.currency === 'KHR' ? '៛' : '$'
})

function loadSettings() {
  try {
    const saved = JSON.parse(
      localStorage.getItem('systemSettings') || '{}'
    )

    settings.value = {
      ...defaultSettings,
      ...saved
    }
  } catch {
    settings.value = { ...defaultSettings }
  }
}

async function saveSettings() {
  if (!settingsForm.value) return

  try {
    await settingsForm.value.validate()

    localStorage.setItem(
      'systemSettings',
      JSON.stringify(settings.value)
    )

    ElMessage.success('Settings saved successfully!')
  } catch {
    ElMessage.error('Please complete all required fields!')
  }
}

async function resetSettings() {
  try {
    await ElMessageBox.confirm(
      'Are you sure you want to reset all settings?',
      'Reset Settings',
      {
        confirmButtonText: 'Reset',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }
    )

    settings.value = { ...defaultSettings }

    localStorage.setItem(
      'systemSettings',
      JSON.stringify(settings.value)
    )

    settingsForm.value?.clearValidate()

    ElMessage.success('Settings reset successfully!')
  } catch {
  }
}

function exportSettings() {
  const data = JSON.stringify(settings.value, null, 2)

  const blob = new Blob([data], {
    type: 'application/json'
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'sale-mini-settings.json'
  link.click()

  URL.revokeObjectURL(url)

  ElMessage.success('Settings exported successfully!')
}

function importSettings(uploadFile) {
  const file = uploadFile.raw

  if (!file) return

  const reader = new FileReader()

  reader.onload = async () => {
    try {
      const imported = JSON.parse(reader.result)

      if (
        !imported ||
        typeof imported !== 'object' ||
        Array.isArray(imported)
      ) {
        throw new Error('Invalid settings file')
      }

      settings.value = {
        ...defaultSettings,
        ...imported
      }

      settingsForm.value?.clearValidate()
      await saveSettings()
    } catch {
      ElMessage.error('Invalid settings file!')
    }
  }

  reader.readAsText(file)
}

onMounted(() => {
  loadSettings()
})
</script>

<style scoped>
:deep(.el-card__header) {
  padding: 18px 20px;
  border-bottom: 1px solid #f1f5f9;
}

:deep(.el-card__body) {
  padding: 22px;
}

:deep(.el-form-item__label) {
  font-weight: 600;
  color: #475569;
}

:deep(.el-input-number) {
  width: 100%;
}

:deep(.el-form-item.is-error .el-input__wrapper) {
  box-shadow: 0 0 0 1px #f56c6c inset !important;
}

:deep(.el-form-item.is-error .el-select__wrapper) {
  box-shadow: 0 0 0 1px #f56c6c inset !important;
}

:deep(.el-form-item.is-error .el-input-number) {
  box-shadow: 0 0 0 1px #f56c6c inset;
  border-radius: 6px;
}

:deep(.el-form-item__error) {
  color: #f56c6c;
  font-size: 12px;
}
</style>
