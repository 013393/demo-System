
<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  products: { type: Array, default: () => [] },
  employees: { type: Array, default: () => [] },
  customers: { type: Array, default: () => [] },
  form: { type: Object, required: true },
  errors: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['add'])

const search = ref('')
const category = ref('')

const categories = [
  'Other',
  'កែច្នៃ',
  'គ្រាប់ធញ្ញជាតិ',
  'គ្រឿងទេស',
  'បន្លែ',
  'ប្រេង',
  'ផលិតផលធ្វើដោយដៃ',
  'ផ្លែឈើ'
]

const filtered = computed(() => {
  const q = search.value.toLowerCase()

  return props.products.filter(p => {
    const productCategory = p.category || ''
    const productName = `${p.id || p.itemId || ''} ${p.name || p.itemName || ''}`.toLowerCase()

    return (
      (!category.value || productCategory === category.value) &&
      productName.includes(q)
    )
  })
})

const selectedEmployee = computed(() => {
  return props.employees.find(employee =>
    String(employee._id || employee.id || employee.employeeId) ===
    String(props.form.employeeId)
  )
})

function handleEmployeeChange() {
  props.form.branchId = selectedEmployee.value?.branchId || ''
}

function getEmployeeId(employee) {
  return String(employee._id || employee.id || employee.employeeId || '')
}

function getCustomerId(customer) {
  return String(customer._id || customer.id || customer.customerId || '')
}

function getEmployeeName(employee) {
  return employee.name ||
    employee.employeeName ||
    employee.fullName ||
    employee.username ||
    getEmployeeId(employee)
}

function getCustomerName(customer) {
  return customer.name ||
    customer.customerName ||
    customer.fullName ||
    getCustomerId(customer)
}

function formatPrice(price) {
  return Number(price || 0).toLocaleString()
}

function fieldClass(error) {
  return error
    ? 'border-red-500 ring-2 ring-red-100'
    : 'border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
}
</script>

<template>
  <section class="flex h-full min-h-0 w-full min-w-0 flex-col gap-3 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm">

    <div class="grid shrink-0 grid-cols-1 gap-3 md:grid-cols-2">

      <div class="min-w-0">
        <label class="grid grid-cols-[105px_minmax(0,1fr)] items-center gap-2 text-sm font-semibold text-slate-700">
          <span>Ref No.</span>
          <input
            v-model="form.refNo"
            type="text"
            placeholder="Enter Ref No."
            class="h-10 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>
      </div>

      <div class="min-w-0">
        <label class="grid grid-cols-[105px_minmax(0,1fr)] items-center gap-2 text-sm font-semibold text-slate-700">
          <span>* Tran Date</span>
          <input
            v-model="form.tranDate"
            type="date"
            :class="fieldClass(errors.tranDate)"
            class="h-10 w-full min-w-0 rounded-lg border bg-white px-3 font-normal outline-none"
          />
        </label>
        <p v-if="errors.tranDate" class="mt-1 pl-[113px] text-xs text-red-500">
          {{ errors.tranDate }}
        </p>
      </div>

      <div class="min-w-0">
        <label class="grid grid-cols-[105px_minmax(0,1fr)] items-center gap-2 text-sm font-semibold text-slate-700">
          <span>* Customer ID</span>
          <select
            v-model="form.customerId"
            :class="fieldClass(errors.customerId)"
            class="h-10 w-full min-w-0 rounded-lg border bg-white px-3 font-normal outline-none"
          >
            <option value="" disabled>Select Customer</option>
            <option
              v-for="customer in customers"
              :key="getCustomerId(customer)"
              :value="getCustomerId(customer)"
            >
              {{ getCustomerName(customer) }}
            </option>
          </select>
        </label>
        <p v-if="errors.customerId" class="mt-1 pl-[113px] text-xs text-red-500">
          {{ errors.customerId }}
        </p>
      </div>

      <div class="min-w-0">
        <label class="grid grid-cols-[105px_minmax(0,1fr)] items-center gap-2 text-sm font-semibold text-slate-700">
          <span>* Employee ID</span>
          <select
            v-model="form.employeeId"
            @change="handleEmployeeChange"
            :class="fieldClass(errors.employeeId)"
            class="h-10 w-full min-w-0 rounded-lg border bg-white px-3 font-normal outline-none"
          >
            <option value="" disabled>Select Employee</option>
            <option
              v-for="employee in employees"
              :key="getEmployeeId(employee)"
              :value="getEmployeeId(employee)"
            >
              {{ getEmployeeName(employee) }}
            </option>
          </select>
        </label>
        <p v-if="errors.employeeId" class="mt-1 pl-[113px] text-xs text-red-500">
          {{ errors.employeeId }}
        </p>
      </div>

      <div class="min-w-0">
        <div class="grid grid-cols-[105px_minmax(0,1fr)] items-center gap-2 text-sm font-semibold text-slate-700">
          <span>* Tran Type</span>

          <div class="flex h-10 min-w-0 items-center gap-6">
            <label class="flex shrink-0 cursor-pointer items-center gap-2 font-normal">
              <input
                v-model="form.tranType"
                type="radio"
                value="Cash_Sale"
                class="h-4 w-4 accent-blue-600"
              />
              <span class="whitespace-nowrap">Cash Sale</span>
            </label>

            <label class="flex shrink-0 cursor-pointer items-center gap-2 font-normal">
              <input
                v-model="form.tranType"
                type="radio"
                value="Invoice"
                class="h-4 w-4 accent-blue-600"
              />
              <span class="whitespace-nowrap">Invoice</span>
            </label>
          </div>
        </div>

        <p v-if="errors.tranType" class="mt-1 pl-[113px] text-xs text-red-500">
          {{ errors.tranType }}
        </p>
      </div>

    </div>

    <div class="flex shrink-0 gap-2 overflow-x-auto pb-1">
      <button
        v-for="c in categories"
        :key="c"
        type="button"
        @click="category = category === c ? '' : c"
        :class="[
          'shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition',
          category === c
            ? 'border-blue-600 bg-blue-600 text-white'
            : 'border-slate-200 bg-white text-slate-600 hover:border-blue-400 hover:bg-blue-50'
        ]"
      >
        {{ c }}
      </button>
    </div>

    <div class="flex shrink-0 items-center gap-3">
      <input
        v-model="search"
        class="h-11 min-w-0 flex-1 rounded-lg border border-slate-300 px-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        placeholder="Search products..."
      />

      <span class="shrink-0 text-sm text-slate-500">
        {{ filtered.length }} Products
      </span>
    </div>

    <div class="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-1">
      <div
        v-if="filtered.length"
        class="grid grid-cols-2 content-start gap-3 sm:grid-cols-3 2xl:grid-cols-3"
      >
        <button
          v-for="p in filtered"
          :key="p.id || p.itemId || p._id"
          type="button"
          @click="emit('add', p)"
          class="flex min-h-[190px] min-w-0 flex-col items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-center transition hover:border-blue-500 hover:bg-blue-50 hover:shadow-md"
        >
          <span class="self-end rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-white">
            {{ formatPrice(p.price) }} ៛
          </span>

          <span class="grid h-[105px] w-[105px] shrink-0 place-content-center rounded-lg bg-slate-100 text-xs text-slate-400">
            No image
            <br />
            available
          </span>

          <span class="w-full break-words text-sm font-semibold text-slate-700">
            {{ p.id || p.itemId }} : {{ p.name || p.itemName }}
          </span>

          <span class="text-sm font-semibold text-blue-600">
            + Add Product
          </span>
        </button>
      </div>

      <div
        v-else
        class="grid min-h-[200px] place-content-center text-sm text-slate-400"
      >
        No products found
      </div>
    </div>

    <div class="shrink-0 border-t border-slate-200 pt-3 text-sm text-slate-500">
      Showing {{ filtered.length }} Products
    </div>

  </section>
</template>
