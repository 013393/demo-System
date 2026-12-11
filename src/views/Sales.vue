<script setup>
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const API = 'http://localhost:3000/api'

const form = reactive({
  tranDate: new Date(),
  customerId: '001',
  employeeId: '',
  tranType: 'Cash_Sale'
})

const products = ref([
  { itemId: 'SVD438', itemName: 'Utilities Internet and other office share cost', price: 380000 },
  { itemId: 'SVD437', itemName: 'Office rental fee', price: 200000 },
  { itemId: 'INVH037', itemName: 'ក៏ប៉ុង', price: 1500 },
  { itemId: 'INVH036', itemName: 'កន្សែង', price: 6000 }
])

const keyword = ref('')

const filtered = computed(() => {
  const k = keyword.value.trim().toLowerCase()

  return k
    ? products.value.filter(p =>
        (p.itemId + p.itemName).toLowerCase().includes(k)
      )
    : products.value
})

const cart = ref([])
const discountMode = ref('%')
const discountInput = ref(0)
const saving = ref(false)
const payVisible = ref(false)
const paid = ref(0)




function addToCart(p) {
  const index = cart.value.findIndex(item =>
    String(item.itemId).trim() === String(p.itemId).trim() &&
    Number(item.price) === Number(p.price)
  )

  if (index !== -1) {
    cart.value[index].qty = Number(cart.value[index].qty) + 1
    return
  }

  cart.value.push({
    itemId: p.itemId,
    itemName: p.itemName,
    price: Number(p.price),
    qty: 1,
    discount: 0
  })
}



function removeRow(index) {
  cart.value.splice(index, 1)
}

function updateQuantity(row) {
  if (Number(row.qty) < 1 || !Number.isFinite(Number(row.qty))) {
    row.qty = 1
  }
}

const lineAmount = item =>
  Math.max(0, Number(item.qty || 0) * Number(item.price || 0) - Number(item.discount || 0))

const subTotal = computed(() =>
  cart.value.reduce((sum, item) => sum + lineAmount(item), 0)
)

const discount = computed(() => {
  const value = Number(discountInput.value) || 0
  const amount = discountMode.value === '%'
    ? (subTotal.value * value) / 100
    : value

  return Math.min(Math.max(0, amount), subTotal.value)
})

const total = computed(() =>
  Math.max(0, subTotal.value - discount.value)
)

const change = computed(() =>
  Math.max(0, Number(paid.value || 0) - total.value)
)

const balance = computed(() =>
  Math.max(0, total.value - Number(paid.value || 0))
)

const fmt = value =>
  Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })

async function createSale() {
  if (!cart.value.length) {
    ElMessage.warning('កន្ត្រកទំនិញទទេ')
    return null
  }

  if (!form.customerId) {
    ElMessage.warning('សូមជ្រើសរើសអតិថិជន')
    return null
  }

  if (!form.employeeId) {
    ElMessage.warning('សូមជ្រើសរើសបុគ្គលិក')
    return null
  }

  if (discount.value > subTotal.value) {
    ElMessage.warning('Discount មិនអាចធំជាង SubTotal បានទេ')
    return null
  }

  if (total.value <= 0) {
    ElMessage.warning('Total ត្រូវតែធំជាង 0')
    return null
  }

  const payload = {
    tranDate: form.tranDate,
    customerId: form.customerId,
    employeeId: form.employeeId,
    tranType: form.tranType,
    subTotal: subTotal.value,
    discount: discount.value,
    total: total.value,
    items: cart.value.map(item => ({
      itemId: item.itemId,
      itemName: item.itemName,
      qty: Number(item.qty),
      price: Number(item.price),
      discount: Number(item.discount || 0),
      amount: lineAmount(item)
    }))
  }

  const res = await fetch(`${API}/sales`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.message || 'Create sale failed')
  }

  return data.data || data
}

function reset() {
  cart.value = []
  keyword.value = ''
  discountInput.value = 0
  discountMode.value = '%'
  paid.value = 0

  form.tranDate = new Date()
  form.customerId = '001'
  form.employeeId = ''
  form.tranType = 'Cash_Sale'
}

async function onSave() {
  saving.value = true

  try {
    const sale = await createSale()

    if (sale) {
      ElMessage.success('បានរក្សាទុក Sale ជោគជ័យ')
      reset()
    }
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    saving.value = false
  }
}

async function openPay() {
  if (!cart.value.length) {
    ElMessage.warning('កន្ត្រកទំនិញទទេ')
    return
  }

  paid.value = form.tranType === 'Cash_Sale' ? total.value : 0
  payVisible.value = true
}

async function confirmPay() {
  if (Number(paid.value) <= 0) {
    ElMessage.warning('សូមបញ្ចូលចំនួនប្រាក់ដែលទទួលបាន')
    return
  }

  if (!cart.value.length) {
    ElMessage.warning('កន្ត្រកទំនិញទទេ')
    return
  }

  if (!form.employeeId) {
    ElMessage.warning('សូមជ្រើសរើសបុគ្គលិក')
    return
  }

  if (Number(paid.value) > total.value) {
    ElMessage.warning('ប្រាក់ដែលទទួលបានមិនអាចលើស Total បានទេ')
    return
  }

  saving.value = true

  try {
    const sale = await createSale()

    if (!sale) return

    const amount = Math.min(Number(paid.value), total.value)

    if (amount > 0) {
      const res = await fetch(`${API}/sales/${sale._id}/pay`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ amount })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || 'Payment failed')
      }
    }

    ElMessage.success('ការបង់ប្រាក់ជោគជ័យ')
    payVisible.value = false
    reset()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    saving.value = false
  }
}

async function onCancel() {
  if (!cart.value.length) {
    reset()
    return
  }

  try {
    await ElMessageBox.confirm(
      'លុបទំនិញក្នុងកន្ត្រកទាំងអស់?',
      'Cancel',
      { type: 'warning' }
    )

    reset()
  } catch {
  }
}
</script>

<template>
 <div class="flex min-h-screen grid-cols-1 gap-3 bg-gray-100 p-2 sm:p-3 lg:grid-cols-[minmax(0,40%)_minmax(0,45%)]">
    <section class="flex min-h-[400px] min-w-0 flex-col rounded-lg border border-gray-200 bg-white p-3 shadow-sm lg:min-h-[calc(100vh-24px)]">
      <div class="mb-4 border-b border-gray-100 pb-3">
        <h2 class="text-lg font-bold text-gray-800">Sale Information</h2>
        <p class="text-xs text-gray-500">Manage sale transaction</p>
      </div>
      <el-form label-position="top">
        <el-row :gutter="12">
          <el-col :xs="24" :sm="12">
            <el-form-item label="Date" required>
              <el-date-picker
                v-model="form.tranDate"
                type="datetime"
                format="DD/MM/YYYY HH:mm"
                class="!w-full"/>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="Customer" required>
              <el-input v-model="form.customerId" placeholder="Customer ID" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="Employee" required>
              <el-input v-model="form.employeeId" placeholder="Employee ID" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="Sale Type" required>
              <el-select v-model="form.tranType" class="!w-full">
                <el-option label="Cash Sale" value="Cash_Sale" />
                <el-option label="Invoice" value="Invoice" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div class="mb-3">
        <el-input
          v-model="keyword"
          placeholder="Search product..."
          clearable>
          <template #prefix>
            <span class="text-gray-400">⌕</span>
          </template>
        </el-input>
      </div>
    <div class="flex flex-wrap content-start gap-2 overflow-y-auto">
  <button
    v-for="p in filtered"
    :key="p.itemId"
    class="relative flex h-36 w-[120px] shrink-0 cursor-pointer flex-col items-center justify-center rounded-lg border border-gray-200 bg-white p-3 text-center transition hover:border-blue-500 hover:bg-blue-50"
    @click="addToCart(p)"
  >
    <span class="absolute right-2 top-2 rounded-full bg-gray-800 px-2 py-1 text-[10px] font-semibold text-white">
      {{ fmt(p.price) }} ៛
    </span>

    <span class="mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
      ▧
    </span>

    <span class="text-xs font-bold text-gray-700">
      {{ p.itemId }}
    </span>

    <span class="mt-1 line-clamp-2 text-[11px] text-gray-500">
      {{ p.itemName }}
    </span>
  </button>

  <el-empty
    v-if="!filtered.length"
    description="រកមិនឃើញផលិតផល"
    class="w-full"
  />
</div>
    </section>
    <section class="flex min-h-[1000%] min-w-0 flex-col rounded-lg border border-gray-200 bg-white p-3 shadow-sm lg:min-h-[calc(110vh-30px)]">
      <div class="mb-3 flex items-center justify-between border-b border-gray-100 pb-3">
        <div>
          <h2 class="text-lg font-bold text-gray-800">Sale Details</h2>
          <p class="text-xs text-gray-500">Items in current sale</p>
        </div>

        <el-tag type="info">{{ cart.length }} Items</el-tag>
      </div>

      <div class="min-h-[240px] flex-1 overflow-x-auto">
        <el-table
          :data="cart"
          height="100%"
          border
          stripe
          empty-text="No Data"
          class="w-full min-w-[790px]">
          <el-table-column type="index" label="NO" width="55" align="center" />
          <el-table-column
            prop="itemId"
            label="CODE"
            width="105"/>
          <el-table-column
            prop="itemName"
            label="ITEM"
            min-width="150"
            show-overflow-tooltip/>
          <el-table-column label="QTY" width="115">
            <template #default="{ row }">
              <el-input-number
                v-model="row.qty"
                :min="1"
                :precision="0"
                size="small"
                controls-position="right"
                class="!w-full"
                @change="updateQuantity(row)"
              />
            </template>
          </el-table-column>

          <el-table-column label="PRICE" width="130">
            <template #default="{ row }">
              <el-input-number
                v-model="row.price"
                :min="0"
                :precision="2"
                :step="1"
                size="small"
                controls-position="right"
                class="!w-full"
              />
            </template>
          </el-table-column>

          <el-table-column label="DISCOUNT" width="120">
            <template #default="{ row }">
              <el-input-number
                v-model="row.discount"
                :min="0"
                :precision="2"
                size="small"
                :controls="false"
                class="!w-full"
              />
            </template>
          </el-table-column>

          <el-table-column label="AMOUNT" width="125" align="right">
            <template #default="{ row }">
              <span class="font-semibold text-gray-700">
                {{ fmt(lineAmount(row)) }}
              </span>
            </template>
          </el-table-column>

          <el-table-column label="ACTION" width="75" align="center">
            <template #default="{ $index }">
              <el-button
                link
                type="danger"
                @click="removeRow($index)"
              >
                ✕
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <footer class="mt-4 flex flex-col gap-4 border-t border-gray-200 pt-4 xl:flex-row xl:items-end xl:justify-between">

        <div class="grid w-full grid-cols-2 gap-2 xl:w-[280px]">
          <el-button
            type="primary"
            class="!ml-0"
            :loading="saving"
            @click="onSave"
          >
            Save
          </el-button>

          <el-button
            type="primary"
            class="!ml-0"
            :loading="saving"
            @click="openPay"
          >
            Pay
          </el-button>

          <el-button
            type="warning"
            class="!ml-0"
            :loading="saving"
            @click="onSave"
          >
            Hold
          </el-button>

          <el-button
            class="!ml-0"
            @click="onCancel"
          >
            Cancel
          </el-button>
        </div>

        <div class="w-full rounded-lg border border-gray-200 bg-gray-50 p-4 xl:w-[300px]">

          <div class="flex items-center justify-between py-1 text-sm">
            <span class="text-gray-500">Sub Total</span>
            <b class="text-gray-800">{{ fmt(subTotal) }} ៛</b>
          </div>

          <div class="flex items-center justify-between gap-2 py-2">
            <el-radio-group v-model="discountMode" size="small">
              <el-radio-button label="%" />
              <el-radio-button label="$" />
            </el-radio-group>

            <el-input-number
              v-model="discountInput"
              :min="0"
              :precision="2"
              size="small"
              :controls="false"
              class="!w-28"
            />
          </div>

          <div class="flex items-center justify-between border-t border-gray-200 py-2 text-sm">
            <span class="text-gray-500">Total Discount</span>
            <b class="text-gray-800">{{ fmt(discount) }} ៛</b>
          </div>

          <div class="mt-2 flex items-center justify-between border-t border-gray-300 pt-3">
            <span class="font-bold text-gray-800">Total</span>
            <b class="text-xl font-bold text-blue-600">
              {{ fmt(total) }} ៛
            </b>
          </div>
        </div>
      </footer>
    </section>

    <el-dialog
      v-model="payVisible"
      title="Receive Payment"
      width="380px"
      class="!max-w-[calc(100vw-24px)]"
    >
      <div class="space-y-4">

        <div class="rounded-lg bg-gray-50 p-4">
          <div class="flex items-center justify-between">
            <span class="text-gray-500">Total</span>
            <b>{{ fmt(total) }} ៛</b>
          </div>

          <div class="mt-2 flex items-center justify-between">
            <span class="text-gray-500">Received</span>
            <b>{{ fmt(paid) }} ៛</b>
          </div>

          <div class="mt-2 flex items-center justify-between">
            <span class="text-gray-500">Balance</span>
            <b class="text-red-500">{{ fmt(balance) }} ៛</b>
          </div>

          <div class="mt-2 flex items-center justify-between">
            <span class="text-gray-500">Change</span>
            <b class="text-green-600">{{ fmt(change) }} ៛</b>
          </div>
        </div>

        <el-form label-position="top">
          <el-form-item label="Received Amount">
            <el-input-number
              v-model="paid"
              :min="0"
              :precision="2"
              :step="1"
              :controls="false"
              class="!w-full"
            />
          </el-form-item>
        </el-form>

        <p
          v-if="paid < total && form.tranType === 'Cash_Sale'"
          class="rounded-lg bg-amber-50 p-3 text-sm text-amber-700"
        >
          Cash Sale មិនទាន់បង់គ្រប់ចំនួនទេ។ Sale នឹងនៅជា Partial។
        </p>
      </div>

      <template #footer>
        <el-button @click="payVisible = false">
          Cancel
        </el-button>

        <el-button
          type="primary"
          :loading="saving"
          @click="confirmPay"
        >
          Confirm Payment
        </el-button>
      </template>
    </el-dialog>

  </div>
</template>
