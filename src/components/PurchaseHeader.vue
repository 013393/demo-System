<template>
  <div class="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_280px_1fr]">
      <div>
        <label class="mb-1.5 block text-sm font-medium text-slate-600">
          Reference No.
        </label>

        <el-input
          :model-value="purchase.refNo"
          placeholder="Auto generated"
          readonly
        />
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-slate-600">
          Transaction Type <span class="text-red-500">*</span>
        </label>

        <el-radio-group
          v-model="purchase.tranType"
          @change="handleTranTypeChange"
          class="transaction-radio"
        >
          <el-radio value="Cash_Purchase">
            Cash Purchase
          </el-radio>

          <el-radio value="Bill">
            Bill
          </el-radio>
        </el-radio-group>

        <p v-if="errors.tranType" class="mt-1 text-xs text-red-500">
          {{ errors.tranType }}
        </p>
      </div>

      <div>
        <label class="mb-1.5 block text-sm font-medium text-slate-600">
          Transaction Date <span class="text-red-500">*</span>
        </label>

        <el-date-picker
          v-model="purchase.tranDate"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="Select date"
          class="!w-full"
          :class="{ 'error-date': errors.tranDate }"
        />

        <p v-if="errors.tranDate" class="mt-1 text-xs text-red-500">
          {{ errors.tranDate }}
        </p>
      </div>

      <div>
        <label class="mb-1.5 block text-sm font-medium text-slate-600">
          Vendor <span class="text-red-500">*</span>
        </label>

        <el-select
          v-model="purchase.vendorId"
          placeholder="Select vendor"
          filterable
          clearable
          class="!w-full"
          :class="{ 'error-select': errors.vendorId }"
        >
          <el-option
            v-for="vendor in vendors"
            :key="getId(vendor)"
            :label="vendor.name || vendor.vendorName || getId(vendor)"
            :value="getId(vendor)"
          />
        </el-select>

        <p v-if="errors.vendorId" class="mt-1 text-xs text-red-500">
          {{ errors.vendorId }}
        </p>
      </div>

      <div>
        <label class="mb-1.5 block text-sm font-medium text-slate-600">
          Employee <span class="text-red-500">*</span>
        </label>

        <el-select
          v-model="purchase.employeeId"
          placeholder="Select employee"
          filterable
          clearable
          class="!w-full"
          :class="{ 'error-select': errors.employeeId }"
          @change="handleEmployeeChange"
        >
          <el-option
            v-for="employee in employees"
            :key="getId(employee)"
            :label="employee.name || employee.employeeName || getId(employee)"
            :value="getId(employee)"
          />
        </el-select>

        <p v-if="errors.employeeId" class="mt-1 text-xs text-red-500">
          {{ errors.employeeId }}
        </p>
      </div>

    </div>
  </div>
</template>

<script setup>
import { watch } from 'vue'

const props = defineProps({
  purchase: {
    type: Object,
    required: true
  },
  vendors: {
    type: Array,
    default: () => []
  },
  employees: {
    type: Array,
    default: () => []
  },
  errors: {
    type: Object,
    default: () => ({})
  }
})

function getId(item) {
  return String(
    item?._id ??
    item?.vendorId ??
    item?.employeeId ??
    item?.id ??
    ''
  )
}

function handleTranTypeChange(value) {
  props.purchase.tranType = value
  props.purchase.refNo = value
}

function handleEmployeeChange(employeeId) {
  const employee = props.employees.find(
    item => getId(item) === String(employeeId || '')
  )

  props.purchase.branchId = employee?.branchId || ''
}

watch(
  () => props.purchase.tranType,
  value => {
    props.purchase.refNo = value || ''
  },
  { immediate: true }
)
</script>

<style scoped>
.error-select :deep(.el-select__wrapper) {
  box-shadow: 0 0 0 1px #ef4444 inset !important;
}

.error-select :deep(.el-select__wrapper:hover),
.error-select :deep(.el-select__wrapper.is-focused) {
  box-shadow: 0 0 0 1px #ef4444 inset !important;
}

.error-date :deep(.el-input__wrapper) {
  box-shadow: 0 0 0 1px #ef4444 inset !important;
}

.transaction-radio {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
}

.transaction-radio :deep(.el-radio) {
  margin-right: 0 !important;
}
</style>
