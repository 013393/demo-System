
<script setup>
import { computed, ref, nextTick, onMounted, onUnmounted } from 'vue'
import {
  Plus,
  ChevronDown,
  XCircle,
  Menu
} from 'lucide-vue-next'

const props = defineProps({
  purchase: {
    type: Object,
    required: true
  },
  products: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['save', 'cancel', 'add-item'])

const openDropdown = ref({})
const activeIndex = ref({})
const inputRefs = ref({})
const dropdownPositions = ref({})

const fallbackProducts = [
  { _id: 'ITM001', name: 'Coca Cola', categoryId: 'CAT002', unitId: 'UNT002', cost: 2000, status: 'Active' },
  { _id: 'ITM002', name: 'Notebook', categoryId: 'CAT001', unitId: 'UNT001', cost: 1500, status: 'Active' },
  { _id: 'ITM003', name: 'Mineral Water', categoryId: 'CAT002', unitId: 'UNT001', cost: 1000, status: 'Active' }
]

if (!Array.isArray(props.purchase.items)) {
  props.purchase.items = []
}

const items = computed(() => props.purchase.items)

const sourceProducts = computed(() => {
  if (props.products.length > 0) {
    return props.products
  }

  try {
    const raw = localStorage.getItem('items')

    if (raw) {
      const parsed = JSON.parse(raw)

      if (Array.isArray(parsed)) return parsed
      if (Array.isArray(parsed?.items)) return parsed.items
      if (Array.isArray(parsed?.data)) return parsed.data
    }
  } catch {
    return fallbackProducts
  }

  return fallbackProducts
})

const activeProducts = computed(() =>
  sourceProducts.value.filter(product => {
    const status = String(product?.status ?? 'Active')
      .trim()
      .toLowerCase()

    return status === 'active' || status === ''
  })
)

const units = computed(() => {
  try {
    const raw = localStorage.getItem('units')
    if (!raw) return []

    const parsed = JSON.parse(raw)

    if (Array.isArray(parsed)) return parsed
    if (Array.isArray(parsed?.data)) return parsed.data

    return []
  } catch {
    return []
  }
})

function getProductId(product) {
  return String(
    product?._id ??
    product?.itemId ??
    product?.id ??
    ''
  )
}

function getProductName(product) {
  return String(
    product?.name ??
    product?.itemName ??
    product?.title ??
    ''
  )
}

function getProductCost(product) {
  return Number(
    product?.cost ??
    product?.purchasePrice ??
    product?.price ??
    0
  )
}

function getUnitName(product) {
  const unitId = product?.unitId ?? product?.uomId

  const unit = units.value.find(
    unit => String(unit?._id ?? unit?.id) === String(unitId)
  )

  return unit?.name || product?.uom || product?.unit || unitId || 'Piece'
}

function setInputRef(id, element) {
  if (element) {
    inputRefs.value[id] = element
  } else {
    delete inputRefs.value[id]
  }
}

function updateDropdownPosition(id) {
  const input = inputRefs.value[id]

  if (!input) return

  const rect = input.getBoundingClientRect()

  const screenWidth = window.innerWidth
  const screenHeight = window.innerHeight

  const width = Math.min(
    Math.max(rect.width, 260),
    screenWidth - 16
  )

  const left = Math.max(
    8,
    Math.min(rect.left, screenWidth - width - 8)
  )

  const spaceBelow = screenHeight - rect.bottom - 12
  const spaceAbove = rect.top - 12

  const openAbove = spaceBelow < 180 && spaceAbove > spaceBelow

  const maxHeight = Math.max(
    100,
    Math.min(288, openAbove ? spaceAbove : spaceBelow)
  )

  const top = openAbove
    ? Math.max(8, rect.top - maxHeight - 4)
    : rect.bottom + 4

  dropdownPositions.value = {
    ...dropdownPositions.value,
    [id]: {
      position: 'fixed',
      top: `${top}px`,
      left: `${left}px`,
      width: `${width}px`,
      maxHeight: `${maxHeight}px`,
      zIndex: 99999
    }
  }
}

function updateAllDropdownPositions() {
  Object.keys(openDropdown.value).forEach(id => {
    if (openDropdown.value[id]) {
      updateDropdownPosition(id)
    }
  })
}

async function openItemDropdown(row) {
  openDropdown.value = {
    ...openDropdown.value,
    [row.id]: true
  }

  activeIndex.value = {
    ...activeIndex.value,
    [row.id]: -1
  }

  await nextTick()
  updateDropdownPosition(row.id)
}

function closeItemDropdown(id) {
  openDropdown.value = {
    ...openDropdown.value,
    [id]: false
  }
}

function closeAllDropdowns() {
  openDropdown.value = {}
}

function handleOutsideClick(event) {
  if (event.target.closest('[data-item-dropdown]')) {
    return
  }

  closeAllDropdowns()
}

function handleWindowScroll() {
  updateAllDropdownPositions()
}

function filteredProducts(row) {
  const search = String(row.itemName || '')
    .trim()
    .toLowerCase()

  if (!search) return activeProducts.value

  return activeProducts.value.filter(product => {
    const name = getProductName(product).toLowerCase()
    const id = getProductId(product).toLowerCase()

    return name.includes(search) || id.includes(search)
  })
}

function selectProduct(row, product) {
  if (!product) return

  row.itemId = getProductId(product)
  row.itemName = getProductName(product)
  row.uom = getUnitName(product)
  row.cost = getProductCost(product)

  if (!Number(row.qty) || Number(row.qty) <= 0) {
    row.qty = 1
  }

  closeItemDropdown(row.id)
}

function handleItemInput(row, value) {
  row.itemName = value

  const search = String(value || '')
    .trim()
    .toLowerCase()

  if (!search) {
    row.itemId = ''
    openItemDropdown(row)
    return
  }

  const exactMatch = activeProducts.value.find(product => {
    return (
      getProductName(product).trim().toLowerCase() === search ||
      getProductId(product).toLowerCase() === search
    )
  })

  if (exactMatch) {
    selectProduct(row, exactMatch)
    return
  }

  row.itemId = ''
  openItemDropdown(row)
}

function selectFirstProduct(row) {
  const results = filteredProducts(row)

  if (results.length > 0) {
    const index = activeIndex.value[row.id] ?? -1

    selectProduct(
      row,
      results[index >= 0 ? index : 0]
    )
  }
}

function handleArrowDown(row) {
  const results = filteredProducts(row)

  if (!openDropdown.value[row.id]) {
    openItemDropdown(row)
    return
  }

  if (!results.length) return

  const current = activeIndex.value[row.id] ?? -1

  activeIndex.value = {
    ...activeIndex.value,
    [row.id]: (current + 1) % results.length
  }
}

function handleArrowUp(row) {
  const results = filteredProducts(row)

  if (!results.length) return

  const current = activeIndex.value[row.id] ?? 0

  activeIndex.value = {
    ...activeIndex.value,
    [row.id]: current <= 0
      ? results.length - 1
      : current - 1
  }
}

function addRow() {
  const nextId = items.value.length
    ? Math.max(...items.value.map(row => Number(row.id) || 0)) + 1
    : 1

  items.value.push({
    id: nextId,
    itemId: '',
    itemName: '',
    memo: '',
    qty: 1,
    uom: '',
    cost: 0
  })

  emit('add-item', nextId)
}

function removeRow(id) {
  props.purchase.items = items.value.filter(
    row => row.id !== id
  )

  closeItemDropdown(id)

  delete inputRefs.value[id]
  delete dropdownPositions.value[id]
  delete activeIndex.value[id]

  if (props.purchase.items.length === 0) {
    addRow()
  }
}

function rowAmount(row) {
  return (Number(row.qty) || 0) * (Number(row.cost) || 0)
}

const totalQty = computed(() =>
  items.value.reduce(
    (sum, row) => sum + (Number(row.qty) || 0),
    0
  )
)

const subTotal = computed(() =>
  items.value.reduce(
    (sum, row) => sum + rowAmount(row),
    0
  )
)

const totalDiscount = computed(() =>
  Math.min(
    Math.max(Number(props.purchase.discount) || 0, 0),
    subTotal.value
  )
)

const totalTax = computed(() => {
  const taxable = Math.max(
    subTotal.value - totalDiscount.value,
    0
  )

  const rate = Math.min(
    Math.max(Number(props.purchase.taxRate) || 0, 0),
    100
  )

  return (taxable * rate) / 100
})

const grandTotal = computed(() =>
  Math.max(
    subTotal.value - totalDiscount.value + totalTax.value,
    0
  )
)

function formatNum(value) {
  return Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

function buildRefNo() {
  const prefix = props.purchase.refPrefix || 'PO'
  const rawNo = String(props.purchase.refNo || '').trim()

  if (!rawNo) {
    return `${prefix}-${Date.now().toString().slice(-6)}`
  }

  if (rawNo.toUpperCase().startsWith(`${prefix.toUpperCase()}-`)) {
    return rawNo
  }

  return `${prefix}-${rawNo}`
}

function handleSave() {
  emit('save', {
    refNo: buildRefNo(),
    tranDate: props.purchase.tranDate,
    vendorId: props.purchase.vendorId,
    employeeId: props.purchase.employeeId,
    totalPaid: Number(props.purchase.totalPaid) || 0,
    discount: totalDiscount.value,

    items: items.value.map(row => ({
      ...row,
      itemId: String(row.itemId || ''),
      itemName: String(row.itemName || '').trim(),
      qty: Number(row.qty) || 0,
      cost: Number(row.cost) || 0,
      amount: rowAmount(row)
    })),

    memo: props.purchase.memo,
    totalQty: totalQty.value,
    subTotal: subTotal.value,
    totalTax: totalTax.value,
    total: grandTotal.value
  })
}

onMounted(() => {
  document.addEventListener('pointerdown', handleOutsideClick)
  window.addEventListener('scroll', handleWindowScroll, true)
  window.addEventListener('resize', handleWindowScroll)
})

onUnmounted(() => {
  document.removeEventListener('pointerdown', handleOutsideClick)
  window.removeEventListener('scroll', handleWindowScroll, true)
  window.removeEventListener('resize', handleWindowScroll)
})
</script>

<template>
  <div class="mt-6">

    <div class="mb-2 flex items-center justify-between">
      <h3 class="text-xs font-bold uppercase tracking-wide text-sky-500">
        ITEM: {{ purchase.currency || 'KHR' }}
      </h3>

      <span class="text-[11px] text-slate-400">
        Select or type item ({{ activeProducts.length }} available)
      </span>
    </div>

    <div class="overflow-x-auto overflow-y-visible rounded-lg border-y border-slate-200 pb-2">
      <table class="w-full min-w-[950px] border-collapse text-xs">

        <thead>
          <tr class="border-b border-slate-300 bg-slate-100 text-[15px] font-semibold uppercase text-slate-800">
            <th class="w-14 px-2 py-3 text-left">NO</th>
            <th class="min-w-[240px] px-3 py-3 text-left">ITEM</th>
            <th class="min-w-[120px] px-2 py-3 text-center">MEMO</th>
            <th class="w-24 px-2 py-3 text-center">QTY</th>
            <th class="w-24 px-2 py-3 text-center">UOM</th>
            <th class="w-32 px-2 py-3 text-right">COST</th>
            <th class="w-36 px-3 py-3 text-right">AMOUNT</th>
            <th class="w-10 px-2 py-3 text-center">
              <Menu :size="13" class="mx-auto" />
            </th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-100">

          <tr
            v-for="(row, index) in items"
            :key="row.id"
            class="hover:bg-slate-50"
          >

            <td class="px-2 py-2.5">
              <span class="inline-flex h-6 w-6 items-center justify-center rounded bg-sky-100 font-semibold text-sky-600">
                {{ index + 1 }}
              </span>
            </td>

            <td class="px-3 py-2.5">

              <div
                class="relative"
                data-item-dropdown
              >

                <div class="relative">

                  <input
                    :ref="el => setInputRef(row.id, el)"
                    :value="row.itemName"
                    type="text"
                    placeholder="Search item name or ID..."
                    autocomplete="off"
                    @focus="openItemDropdown(row)"
                    @click="openItemDropdown(row)"
                    @input="handleItemInput(row, $event.target.value)"
                    @keydown.enter.prevent="selectFirstProduct(row)"
                    @keydown.arrow-down.prevent="handleArrowDown(row)"
                    @keydown.arrow-up.prevent="handleArrowUp(row)"
                    @keydown.escape="closeItemDropdown(row.id)"
                    class="h-9 w-full rounded border border-slate-200 bg-white px-2.5 pr-8 text-xs outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                  />

                  <button
                    type="button"
                    tabindex="-1"
                    @mousedown.prevent
                    @click="openDropdown[row.id] ? closeItemDropdown(row.id) : openItemDropdown(row)"
                    class="absolute right-2 top-2.5 text-slate-400 transition hover:text-sky-500"
                  >
                    <ChevronDown :size="14" />
                  </button>

                </div>

                <Teleport to="body">
                  <div
                    v-if="openDropdown[row.id]"
                    data-item-dropdown
                    :style="dropdownPositions[row.id]"
                    class="overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-2xl"
                  >

                    <div class="sticky top-0 border-b border-slate-100 bg-slate-50 px-3 py-2">
                      <span class="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        Available Products ({{ filteredProducts(row).length }})
                      </span>
                    </div>

                    <button
                      v-for="(product, productIndex) in filteredProducts(row)"
                      :key="getProductId(product) || productIndex"
                      type="button"
                      @mousedown.prevent="selectProduct(row, product)"
                      :class="[
                        'flex w-full items-center justify-between border-b border-slate-50 px-3 py-2.5 text-left transition',
                        activeIndex[row.id] === productIndex
                          ? 'bg-sky-100'
                          : 'hover:bg-sky-50'
                      ]"
                    >

                      <div class="min-w-0">
                        <p class="truncate text-xs font-semibold text-slate-700">
                          {{ getProductName(product) }}
                        </p>

                        <p class="mt-1 text-[10px] text-slate-400">
                          ID: {{ getProductId(product) }}
                        </p>
                      </div>

                      <div class="ml-3 shrink-0 text-right">
                        <p class="text-xs font-bold text-sky-600">
                          {{ formatNum(getProductCost(product)) }}
                        </p>

                        <p class="mt-0.5 text-[10px] text-slate-400">
                          {{ getUnitName(product) }}
                        </p>
                      </div>

                    </button>

                    <div
                      v-if="filteredProducts(row).length === 0"
                      class="px-3 py-6 text-center"
                    >
                      <p class="text-xs font-medium text-slate-500">
                        No items found
                      </p>

                      <p class="mt-1 text-[10px] text-slate-400">
                        Try another item name or ID
                      </p>
                    </div>

                  </div>
                </Teleport>

              </div>

              <p
                v-if="row.itemId"
                class="mt-1 px-1 text-[10px] text-emerald-600"
              >
                ID: {{ row.itemId }}
              </p>

              <p
                v-else-if="row.itemName"
                class="mt-1 px-1 text-[10px] text-amber-500"
              >
                Manual Item
              </p>

            </td>

            <td class="px-2 py-2.5">
              <input
                v-model="row.memo"
                type="text"
                placeholder="Memo"
                class="h-8 w-full rounded border border-transparent px-2 text-center text-xs outline-none focus:border-sky-300"
              />
            </td>

            <td class="px-2 py-2.5">
              <input
                v-model.number="row.qty"
                type="number"
                min="0"
                step="any"
                class="no-spinner h-8 w-full rounded border border-transparent px-2 text-center text-xs outline-none focus:border-sky-300"
              />
            </td>

            <td class="px-2 py-2.5">
              <input
                v-model="row.uom"
                type="text"
                placeholder="UOM"
                class="h-8 w-full rounded border border-transparent px-2 text-center text-xs outline-none focus:border-sky-300"
              />
            </td>

            <td class="px-2 py-2.5">
              <input
                v-model.number="row.cost"
                type="number"
                min="0"
                step="any"
                class="no-spinner h-8 w-full rounded border border-transparent px-2 text-right text-xs outline-none focus:border-sky-300"
              />
            </td>

            <td class="px-3 py-2.5 text-right font-semibold text-slate-700">
              {{ formatNum(rowAmount(row)) }}
            </td>

            <td class="px-2 py-2.5 text-center">
              <button
                type="button"
                @click="removeRow(row.id)"
                class="text-rose-400 transition hover:text-rose-600"
                title="Remove row"
              >
                <XCircle :size="15" />
              </button>
            </td>

          </tr>

        </tbody>
      </table>
    </div>

    <div class="mt-3 flex items-center justify-between">

      <div class="inline-flex overflow-hidden rounded">

        <button
          type="button"
          @click="addRow"
          class="inline-flex h-8 items-center gap-1 bg-sky-500 px-3 text-xs font-medium text-white hover:bg-sky-600"
        >
          <Plus :size="14" />
          New
        </button>

        <button
          type="button"
          @click="addRow"
          class="inline-flex h-8 items-center border-l border-sky-600 bg-sky-500 px-2 text-white hover:bg-sky-600"
        >
          <ChevronDown :size="14" />
        </button>

      </div>

      <span class="rounded bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-500">
        Total Qty: {{ totalQty }}
      </span>

    </div>

    <div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">

      <div class="lg:col-span-8">
        <textarea
          v-model="purchase.memo"
          placeholder="Memo"
          rows="5"
          class="w-full resize-y rounded border border-slate-200 bg-white p-3 text-xs outline-none focus:border-sky-400"
        />
      </div>

      <div class="flex flex-col justify-between lg:col-span-4">

        <div class="rounded border border-slate-200 bg-white px-3.5 py-2.5 text-xs">

          <div class="flex items-center justify-between py-1.5">
            <span class="font-medium text-sky-600">SubTotal</span>
            <span class="font-semibold">{{ formatNum(subTotal) }}</span>
          </div>

          <div class="flex items-center justify-between py-1.5">
            <span class="font-medium text-amber-500">Total Discount</span>
            <span class="font-semibold">{{ formatNum(totalDiscount) }}</span>
          </div>

          <div class="flex items-center justify-between border-b border-slate-100 pb-2 pt-1">
            <span class="font-medium text-emerald-600">Total Tax</span>
            <span class="font-semibold">{{ formatNum(totalTax) }}</span>
          </div>

          <div class="flex items-center justify-between pt-2">
            <span class="font-bold">Total</span>
            <span class="font-bold text-sky-600">
              {{ formatNum(grandTotal) }}
            </span>
          </div>

        </div>

        <div class="mt-3 flex items-center justify-end gap-2">

          <div class="inline-flex overflow-hidden rounded">

            <button
              type="button"
              @click="handleSave"
              class="h-8 bg-sky-500 px-3.5 text-xs font-medium text-white hover:bg-sky-600"
            >
              Save &amp; Close
            </button>

            <button
              type="button"
              @click="handleSave"
              class="inline-flex h-8 items-center border-l border-sky-600 bg-sky-500 px-2 text-white hover:bg-sky-600"
            >
              <ChevronDown :size="14" />
            </button>

          </div>

          <button
            type="button"
            @click="emit('cancel')"
            class="h-8 rounded border border-slate-200 bg-white px-4 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

        </div>

      </div>
    </div>

  </div>
</template>

<style scoped>
.no-spinner::-webkit-inner-spin-button,
.no-spinner::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.no-spinner {
  -moz-appearance: textfield;
}
</style>
