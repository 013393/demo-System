
<script setup>
import { ref, computed } from 'vue'
import {
  Trash2,
  Save,
  CreditCard,
  Pause,
  X,
  ShoppingCart
} from 'lucide-vue-next'

const props = defineProps({
  items: { type: Array, default: () => [] },
  totalReceived: { type: Number, default: 0 }
})

const emit = defineEmits([
  'remove',
  'clear',
  'update-price',
  'save',
  'pay',
  'hold'
])

const refNo = ref('15997')
const discountType = ref('%')
const discountValue = ref(0)

const subTotal = computed(() =>
  props.items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0),
    0
  )
)

const discount = computed(() => {
  const amount = discountType.value === '%'
    ? subTotal.value * Number(discountValue.value || 0) / 100
    : Number(discountValue.value || 0)

  return Math.min(Math.max(amount, 0), subTotal.value)
})

const total = computed(() => subTotal.value - discount.value)

const received = computed(() => Number(props.totalReceived || 0))

const status = computed(() => {
  if (received.value >= total.value && total.value > 0) return 'Closed'
  if (received.value > 0) return 'Partial'
  return 'Open'
})

const remaining = computed(() => Math.max(total.value - received.value, 0))

function formatPrice(price) {
  return Number(price || 0).toLocaleString()
}

function save() {
  emit('save', {
    subTotal: subTotal.value,
    discount: discount.value,
    total: total.value
  })
}

function pay() {
  emit('pay', {
    subTotal: subTotal.value,
    discount: discount.value,
    total: total.value
  })
}

function hold() {
  emit('hold', {
    subTotal: subTotal.value,
    discount: discount.value,
    total: total.value
  })
}
</script>

<template>
  <section class="flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm">

    <div class="mb-4 flex shrink-0 items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <ShoppingCart :size="21" class="text-blue-600" />
        <h2 class="text-lg font-bold text-slate-800">Sales Cart</h2>

        <span class="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
          {{ items.length }} Items
        </span>
      </div>
    </div>

    <div class="mb-3 flex shrink-0 items-center gap-3">
      <label class="shrink-0 text-sm font-semibold text-slate-600">
        Ref No
      </label>
      <input
        v-model="refNo"
        class="h-10 w-full max-w-[160px] rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>

    <div class="min-h-0 flex-1 overflow-auto rounded-lg border border-slate-200">
      <table class="w-full min-w-[650px] border-collapse text-sm">
        <thead class="sticky top-0 z-10 bg-slate-100">
          <tr class="text-slate-600">
            <th class="border-b border-slate-200 px-3 py-3 text-center">NO</th>
            <th class="border-b border-slate-200 px-3 py-3 text-left">ITEM</th>
            <th class="border-b border-slate-200 px-3 py-3 text-center">QTY</th>
            <th class="border-b border-slate-200 px-3 py-3 text-right">PRICE</th>
            <th class="border-b border-slate-200 px-3 py-3 text-right">AMOUNT</th>
            <th class="border-b border-slate-200 px-3 py-3 text-center">ACTION</th>
          </tr>
        </thead>

        <tbody>
          <tr v-if="!items.length">
            <td colspan="6" class="h-40 text-center text-slate-400">
              No Data
            </td>
          </tr>

          <tr
            v-for="(item, index) in items"
            :key="item.rowId"
            class="border-b border-slate-100 transition hover:bg-slate-50"
          >
            <td class="px-3 py-3 text-center text-slate-500">
              {{ index + 1 }}
            </td>

            <td class="max-w-[220px] px-3 py-3 font-medium text-slate-700">
              {{ item.name || item.itemName }}
            </td>

            <td class="px-3 py-3 text-center font-semibold">
              {{ item.qty }}
            </td>

            <td class="px-3 py-3 text-right">
              <input
                type="number"
                min="0"
                :value="item.price"
                @input="emit('update-price', item.rowId, Math.max(Number($event.target.value) || 0, 0))"
                class="no-spinner w-24 rounded-md border border-slate-300 px-2 py-2 text-right outline-none focus:border-blue-500"
              />
            </td>

            <td class="px-3 py-3 text-right font-semibold text-slate-800">
              {{ formatPrice(item.price * item.qty) }} ៛
            </td>

            <td class="px-3 py-3 text-center">
              <button
                type="button"
                @click="emit('remove', item.rowId)"
                class="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
              >
                <Trash2 :size="17" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-4 grid shrink-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_250px]">

      <div class="grid content-start gap-2 self-end sm:grid-cols-2">

        <button
          type="button"
          @click="save"
          :disabled="!items.length"
          class="flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Save :size="17" />
          Save
        </button>

        <button
          type="button"
          @click="pay"
          :disabled="!items.length"
          class="flex h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <CreditCard :size="17" />
          Pay
        </button>

        <button
          type="button"
          @click="hold"
          :disabled="!items.length"
          class="flex h-11 items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Pause :size="17" />
          Hold
        </button>

        <button
          type="button"
          @click="emit('clear')"
          class="flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
        >
          <X :size="17" />
          Cancel
        </button>

      </div>

      <div class="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div class="space-y-3 text-sm">

          <div class="flex items-center justify-between gap-2">
            <span class="text-slate-600">Sub Total</span>
            <strong class="text-slate-800">
              {{ formatPrice(subTotal) }} ៛
            </strong>
          </div>

          <div class="flex items-center justify-between gap-2">
            <span class="text-slate-600">Discount</span>

            <div class="flex items-center gap-1">
              <button
                type="button"
                @click="discountType = '%'"
                :class="discountType === '%' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600'"
                class="rounded-md border border-slate-200 px-2 py-1"
              >
                %
              </button>

              <button
                type="button"
                @click="discountType = '៛'"
                :class="discountType === '៛' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600'"
                class="rounded-md border border-slate-200 px-2 py-1"
              >
                ៛
              </button>

              <input
                v-model.number="discountValue"
                type="number"
                min="0"
                class="no-spinner w-20 rounded-md border border-slate-300 px-2 py-1 text-right outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div class="flex items-center justify-between gap-2">
            <span class="text-slate-600">Total Discount</span>
            <strong class="text-red-600">
              -{{ formatPrice(discount) }} ៛
            </strong>
          </div>

          <div class="flex items-center justify-between gap-2">
            <span class="text-slate-600">Total Tax</span>
            <strong>0 ៛</strong>
          </div>

          <div class="flex items-center justify-between gap-2 border-t border-slate-200 pt-3">
            <span class="font-bold text-slate-800">Total</span>
            <strong class="text-lg text-blue-700">
              {{ formatPrice(total) }} ៛
            </strong>
          </div>

          <div class="flex items-center justify-between gap-2">
            <span class="text-slate-600">Total Received</span>
            <strong>{{ formatPrice(received) }} ៛</strong>
          </div>

          <div class="flex items-center justify-between gap-2">
            <span class="text-slate-600">Remaining</span>
            <strong class="text-orange-600">
              {{ formatPrice(remaining) }} ៛
            </strong>
          </div>

          <div class="flex items-center justify-between border-t border-slate-200 pt-3">
            <span class="font-semibold text-slate-700">Status</span>

            <span
              :class="{
                'bg-red-100 text-red-700': status === 'Open',
                'bg-amber-100 text-amber-700': status === 'Partial',
                'bg-emerald-100 text-emerald-700': status === 'Closed'
              }"
              class="rounded-full px-3 py-1 text-xs font-bold"
            >
              {{ status }}
            </span>
          </div>

        </div>
      </div>
    </div>

  </section>
</template>
<style>
.no-spinner::-webkit-inner-spin-button,
.no-spinner::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.no-spinner {
  -moz-appearance: textfield;
  appearance: textfield;
}
</style>