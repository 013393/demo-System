
<template>
  <div class="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <div class="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
      <div>
        <h3 class="text-sm font-bold text-slate-800">
          Purchase Information
        </h3>
        <p class="mt-1 text-xs text-slate-500">
          Enter purchase transaction details
        </p>
      </div>

      <span class="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600">
        Purchase
      </span>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

      <div>
        <label class="mb-1.5 block font-medium text-slate-600">
          Reference No.
        </label>
        <el-input
          :model-value="purchase.refNo"
          placeholder="Auto generated"
          readonly
        />
      </div>

      <div>
        <label class="mb-1.5 block font-medium text-slate-600">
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
        <label class="mb-1.5 block font-medium text-slate-600">
          Expected Date
        </label>
        <el-date-picker
          v-model="purchase.expectDate"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="Select expected date"
          class="!w-full"
        />
      </div>

      <div>
        <label class="mb-1.5 block font-medium text-slate-600">
          PO Category
        </label>
        <el-select
          v-model="purchase.poCategory"
          placeholder="Select category"
          clearable
          class="!w-full"
        >
          <el-option label="General" value="General" />
          <el-option label="Office Supplies" value="Office Supplies" />
          <el-option label="Equipment" value="Equipment" />
          <el-option label="Other" value="Other" />
        </el-select>
      </div>

      <div>
        <label class="mb-1.5 block font-medium text-slate-600">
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
        <label class="mb-1.5 block font-medium text-slate-600">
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

      <div>
        <label class="mb-1.5 block font-medium text-slate-600">
          Cash Account
        </label>
        <el-input
          v-model="purchase.cashAccount"
          placeholder="Enter cash account"
          clearable
        />
      </div>

      <div>
        <label class="mb-1.5 block font-medium text-slate-600">
          Tax Rate (%)
        </label>
        <el-input-number
          v-model="purchase.taxRate"
          :min="0"
          :max="100"
          :precision="2"
          :step="1"
          controls-position="right"
          class="!w-full"
        />
      </div>

      <div>
        <label class="mb-1.5 block font-medium text-slate-600">
          Discount
        </label>
        <el-input-number
          v-model="purchase.discount"
          :min="0"
          :precision="2"
          :step="1"
          controls-position="right"
          class="!w-full"
        />
      </div>

      <div>
        <label class="mb-1.5 block font-medium text-slate-600">
          Total Paid
        </label>
        <el-input-number
          v-model="purchase.totalPaid"
          :min="0"
          :precision="2"
          :step="1"
          controls-position="right"
          class="!w-full"
        />
      </div>

      <div>
        <label class="mb-1.5 block font-medium text-slate-600">
          Currency
        </label>
        <el-select
          v-model="purchase.currency"
          class="!w-full"
        >
          <el-option label="KHR (៛)" value="KHR" />
          <el-option label="USD ($)" value="USD" />
        </el-select>
      </div>

      <div class="sm:col-span-2 lg:col-span-3">
        <label class="mb-1.5 block font-medium text-slate-600">
          Memo
        </label>
        <el-input
          v-model="purchase.memo"
          type="textarea"
          :rows="2"
          placeholder="Enter purchase memo..."
          resize="none"
        />
      </div>

    </div>
  </div>
</template>

<script setup>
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

function handleEmployeeChange(employeeId) {
  const employee = props.employees.find(
    item => getId(item) === String(employeeId || '')
  )

  props.purchase.branchId = employee?.branchId || ''
}
</script>

<style>
.error-select .el-select__wrapper {
  box-shadow: 0 0 0 1px #ef4444 inset !important;
}

.error-select .el-select__wrapper:hover,
.error-select .el-select__wrapper.is-focused {
  box-shadow: 0 0 0 1px #ef4444 inset !important;
}

.error-date .el-input__wrapper {
  box-shadow: 0 0 0 1px #ef4444 inset !important;
}
</style>
