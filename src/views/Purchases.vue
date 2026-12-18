<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PurchaseHeader from '../components/PurchaseHeader.vue'
import PurchaseItems from '../components/PurchaseItems.vue'

const API = 'http://localhost:3000/api'

const employees = ref([])
const vendors = ref([])
const products = ref([])
const errors = ref({})
const saving = ref(false)

const defaultProducts = [
  { _id: 'ITM001', name: 'Coca Cola', categoryId: 'CAT002', unitId: 'UNT002', cost: 2000, status: 'Active' },
  { _id: 'ITM002', name: 'Notebook', categoryId: 'CAT001', unitId: 'UNT001', cost: 1500, status: 'Active' },
  { _id: 'ITM003', name: 'Mineral Water', categoryId: 'CAT002', unitId: 'UNT001', cost: 1000, status: 'Active' }
]

function today() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

function createPurchase() {
  return {
    refPrefix: 'PO',
    refNo: '',
    tranType: 'Purchase',
    tranDate: today(),
    expectDate: today(),
    poCategory: '',
    employeeId: '',
    vendorId: '',
    branchId: '',
    totalPaid: 0,
    cashAccount: '',
    taxRate: 0,
    discount: 0,
    currency: 'KHR',
    memo: '',
    subTotal: 0,
    total: 0,
    status: 'Open',
    statusDate: {
      open: null,
      partial: null,
      closed: null
    },
    items: [
      {
        id: 1,
        itemId: '',
        itemName: '',
        memo: '',
        qty: 1,
        uom: '',
        cost: 0
      }
    ]
  }
}

const purchase = ref(createPurchase())

function getId(item) {
  return String(
    item?._id ??
    item?.itemId ??
    item?.id ??
    ''
  )
}

function readLocalArray(key) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []

    const data = JSON.parse(raw)
    if (Array.isArray(data)) return data
    if (Array.isArray(data?.items)) return data.items
    if (Array.isArray(data?.data)) return data.data

    return []
  } catch (error) {
    console.error(`Cannot read ${key}:`, error)
    return []
  }
}

function loadLocalData() {
  employees.value = readLocalArray('employees')
  vendors.value = readLocalArray('vendors')

  const localItems = readLocalArray('items')
  products.value = localItems.length > 0 ? localItems : defaultProducts
}

function handleLocalUpdate() {
  loadLocalData()
}

function handleEmployeeChange() {
  const employee = employees.value.find(
    item => getId(item) === String(purchase.value.employeeId)
  )
  purchase.value.branchId = employee?.branchId || ''
}

watch(
  () => purchase.value.employeeId,
  handleEmployeeChange
)

const subTotal = computed(() =>
  (purchase.value.items || []).reduce((sum, row) => {
    return sum + (Number(row.qty) || 0) * (Number(row.cost) || 0)
  }, 0)
)

const discount = computed(() =>
  Math.max(0, Number(purchase.value.discount) || 0)
)

const taxAmount = computed(() => {
  const rate = Math.min(
    Math.max(Number(purchase.value.taxRate) || 0, 0),
    100
  )
  return (Math.max(0, subTotal.value - discount.value) * rate) / 100
})

const total = computed(() =>
  Math.max(0, subTotal.value - discount.value + taxAmount.value)
)

const totalPaid = computed(() =>
  Math.max(0, Number(purchase.value.totalPaid) || 0)
)

const remaining = computed(() =>
  Math.max(0, total.value - totalPaid.value)
)

const status = computed(() => {
  if (total.value <= 0 || totalPaid.value <= 0) return 'Open'
  if (totalPaid.value >= total.value) return 'Closed'
  return 'Partial'
})

function generateRefNo() {
  return `${purchase.value.refPrefix || 'PO'}-${Date.now().toString().slice(-6)}`
}

function validatePurchase() {
  errors.value = {}

  if (!String(purchase.value.refNo || '').trim()) {
    purchase.value.refNo = generateRefNo()
  }

  if (!purchase.value.tranDate) {
    errors.value.tranDate = 'Date is required'
  }

  if (!purchase.value.vendorId) {
    errors.value.vendorId = 'Vendor is required'
  }

  if (!purchase.value.employeeId) {
    errors.value.employeeId = 'Employee is required'
  }

  if (totalPaid.value > total.value) {
    ElMessage.error('Total Paid cannot be greater than Total')
    return false
  }

  if (discount.value > subTotal.value) {
    ElMessage.error('Discount cannot be greater than SubTotal')
    return false
  }

  const validItems = (purchase.value.items || []).filter(row =>
    (row.itemId || String(row.itemName || '').trim()) &&
    Number(row.qty) > 0 &&
    Number(row.cost) >= 0
  )

  if (validItems.length === 0) {
    ElMessage.error('Please select at least one item and enter quantity')
    return false
  }

  if (Object.keys(errors.value).length > 0) {
    ElMessage.error('Please complete required fields')
    return false
  }

  return true
}

function buildStatusDate(previousStatusDate = {}) {
  const now = new Date()
  const currentStatus = status.value

  return {
    open: previousStatusDate.open || now,
    partial: currentStatus === 'Partial'
      ? previousStatusDate.partial || now
      : previousStatusDate.partial || null,
    closed: currentStatus === 'Closed'
      ? previousStatusDate.closed || now
      : previousStatusDate.closed || null
  }
}

function normalizePurchaseItems(rows) {
  return (rows || [])
    .filter(row =>
      (row.itemId || String(row.itemName || '').trim()) &&
      Number(row.qty) > 0
    )
    .map(row => {
      const product = products.value.find(
        item => getId(item) === String(row.itemId)
      )

      return {
        itemId: String(row.itemId || ''),
        itemName: product?.name || String(row.itemName || '').trim(),
        memo: row.memo || '',
        qty: Number(row.qty),
        uom: row.uom || '',
        cost: Number(row.cost) || 0,
        amount: Number(row.qty) * Number(row.cost || 0)
      }
    })
}

async function handleSave(data = {}) {
  if (saving.value) return
  if (!validatePurchase()) return

  handleEmployeeChange()

  const validItems = normalizePurchaseItems(
    data.items || purchase.value.items
  )

  if (!validItems.length) {
    ElMessage.error('Please add at least one valid item')
    return
  }

  const employee = employees.value.find(
    item => getId(item) === String(purchase.value.employeeId)
  )

  const refCode = String(data.refNo || purchase.value.refNo).trim()

  const payload = {
    _id: refCode,
    refNo: refCode,
    tranType: purchase.value.tranType,
    tranDate: new Date(`${purchase.value.tranDate}T00:00:00`).toISOString(),
    vendorId: String(purchase.value.vendorId),
    employeeId: String(purchase.value.employeeId),
    currency: purchase.value.currency || 'KHR',
    subTotal: subTotal.value,
    discount: discount.value,
    total: total.value,
    status: status.value,
    statusDate: buildStatusDate(purchase.value.statusDate),
    totalPaid: totalPaid.value,
    branchId: employee?.branchId || '',
    items: validItems
  }

  saving.value = true

  try {
    const response = await fetch(`${API}/purchases`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    const result = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(result.message || 'Failed to save purchase')
    }

    ElMessage.success('Purchase saved successfully')
    purchase.value = createPurchase()
    errors.value = {}
  } catch (error) {
    ElMessage.error(error.message || 'Cannot connect to server')
  } finally {
    saving.value = false
  }
}

async function handleCancel() {
  try {
    await ElMessageBox.confirm(
      'Are you sure you want to cancel this purchase?',
      'Confirm Cancel',
      {
        confirmButtonText: 'Yes',
        cancelButtonText: 'No',
        type: 'warning'
      }
    )

    purchase.value = createPurchase()
    errors.value = {}
    ElMessage.success('Purchase cancelled')
  } catch {
    return
  }
}

function handleAddItem(id) {
  console.log('New Purchase Row:', id)
}

function formatMoney(value) {
  return Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

onMounted(() => {
  loadLocalData()
  window.addEventListener('storage', handleLocalUpdate)
  window.addEventListener('items-updated', handleLocalUpdate)
  window.addEventListener('employees-updated', handleLocalUpdate)
  window.addEventListener('vendors-updated', handleLocalUpdate)
})

onUnmounted(() => {
  window.removeEventListener('storage', handleLocalUpdate)
  window.removeEventListener('items-updated', handleLocalUpdate)
  window.removeEventListener('employees-updated', handleLocalUpdate)
  window.removeEventListener('vendors-updated', handleLocalUpdate)
})
</script>

<template>
  <div class="h-full min-h-0 w-full overflow-y-auto bg-slate-50 p-3 md:p-4">
    <div class="mx-auto w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-700 shadow-sm md:p-4">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-bold text-slate-800">
            Purchase Entry
          </h2>

          <p class="text-xs text-slate-500">
            Create and manage purchase transactions
          </p>
        </div>

        <div class="flex gap-2">
          <button
            type="button"
            @click="handleCancel"
            class="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="button"
            @click="handleSave()"
            :disabled="saving"
            class="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{ saving ? 'Saving...' : 'Save Purchase' }}
          </button>
        </div>
      </div>

      <PurchaseHeader
        :purchase="purchase"
        :vendors="vendors"
        :employees="employees"
        :errors="errors"
      />

      <PurchaseItems
        :purchase="purchase"
        :products="products"
        @save="handleSave"
        @cancel="handleCancel"
        @add-item="handleAddItem"
      />

      </div>
  </div>
</template>