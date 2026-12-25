<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import ProductPanel from '../components/ProductPanel.vue'
import CartPanel from '../components/CartPanel.vue'

function today() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

const products = ref([
  { id: 'SVD438', name: 'Utilities Internet and other office share cost', price: 380000, category: 'Other' },
  { id: 'SVD437', name: 'Office rental fee', price: 200000, category: 'Other' },
  { id: 'INVH037', name: 'កំប៉ុង', price: 1500, category: 'Other' },
  { id: 'INVH036', name: 'កន្សែង', price: 6000, category: 'Other' },
  { id: 'INVH035', name: 'កន្ត្រកកាដូរធំ', price: 200000, category: 'Other' },
  { id: 'INVH034', name: 'កន្ត្រកកាដូរតូច', price: 117600, category: 'Other' },
  { id: 'INVH033', name: 'កន្ត្រកកាដូរតូច', price: 118600, category: 'Other' },
  { id: 'INVH032', name: 'ខ្សែយួរកែវកាហ្វេក្រមា', price: 800, category: 'Other' }
])

const employees = ref([])
const customers = ref([])
const cart = ref([])
const errors = ref({})

let nextRowId = 1

const form = ref({
  tranDate: today(),
  employeeId: '',
  customerId: '',
  branchId: '',
  tranType: 'Cash_Sale',
  totalReceived: 0
})

const selectedEmployee = computed(() => {
  return employees.value.find(employee =>
    String(employee._id || employee.id || employee.employeeId) ===
    String(form.value.employeeId)
  )
})

function loadLocalData(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

function saveLocalData(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

function getNextId(data) {
  const maxId = data.reduce((max, item) => {
    const id = Number(item._id || item.id || 0)
    return Number.isFinite(id) ? Math.max(max, id) : max
  }, 0)

  return maxId + 1
}

function findCustomer(id) {
  return customers.value.find(customer =>
    String(customer._id || customer.id || customer.customerId) === String(id)
  )
}

function findEmployee(id) {
  return employees.value.find(employee =>
    String(employee._id || employee.id || employee.employeeId) === String(id)
  )
}

function createReceipt(payment, receipts) {
  const exists = receipts.some(receipt =>
    String(receipt.paymentId) === String(payment._id)
  )

  if (exists) return

  const customer = findCustomer(payment.customerId)
  const employee = findEmployee(payment.employeeId)

  receipts.push({
    _id: getNextId(receipts),
    paymentId: payment._id,
    saleId: payment.saleId,
    tranDate: payment.paymentDate,
    customerId: payment.customerId,
    customerName: customer?.name || customer?.customerName || '',
    employeeId: payment.employeeId,
    employeeName: employee?.name || employee?.employeeName || '',
    branchId: payment.branchId || '',
    receive: Number(payment.amount || 0),
    discount: 0,
    memo: payment.memo || ''
  })
}

onMounted(() => {
  employees.value = loadLocalData('employees')
  customers.value = loadLocalData('customers')

  if (form.value.employeeId) {
    handleEmployeeChange()
  }
})

function handleEmployeeChange() {
  form.value.branchId = selectedEmployee.value?.branchId || ''
}

function getProductId(product) {
  return String(product.id || product.itemId || product._id || '')
}

function getProductName(product) {
  return product.name || product.itemName || ''
}

function addItem(product) {
  const productId = getProductId(product)
  const price = Number(product.price || 0)

  const existing = cart.value.find(item =>
    getProductId(item) === productId &&
    Number(item.price) === price
  )

  if (existing) {
    existing.qty += 1
    return
  }

  cart.value.push({
    ...product,
    id: product.id || product.itemId || product._id,
    name: getProductName(product),
    price,
    qty: 1,
    rowId: nextRowId++
  })
}

function updatePrice(payload) {
  const rowId = payload?.rowId
  const price = Number(payload?.price)

  const item = cart.value.find(item => item.rowId === rowId)

  if (!item) return

  item.price = Math.max(0, price || 0)
}

function removeItem(rowId) {
  cart.value = cart.value.filter(row =>
    row.rowId !== rowId
  )
}

function clearCart() {
  cart.value = []
  form.value.totalReceived = 0
}

function validateForm() {
  errors.value = {}

  if (!form.value.tranDate) {
    errors.value.tranDate = 'Tran Date is required'
  }

  if (!form.value.customerId) {
    errors.value.customerId = 'Customer ID is required'
  }

  if (!form.value.employeeId) {
    errors.value.employeeId = 'Employee ID is required'
  }

  if (!form.value.tranType) {
    errors.value.tranType = 'Tran Type is required'
  }

  if (Object.keys(errors.value).length > 0) {
    ElMessage.error('Please fill in all required fields')
    return false
  }

  if (cart.value.length === 0) {
    ElMessage.error('Please add at least one product')
    return false
  }

  return true
}

function submitSale(totals, action = 'save') {
  if (!validateForm()) return

  const subTotal = Number(totals.subTotal || 0)
  const discount = Number(totals.discount || 0)
  const total = Math.max(0, subTotal - discount)

  let received = 0

  if (action === 'pay') {
    received = total
  } else if (action === 'save') {
    received = Math.max(0, Number(form.value.totalReceived || 0))
  }

  if (received > total) {
    ElMessage.error('Received amount cannot exceed total amount')
    return
  }

  const balance = Math.max(0, total - received)

  let status = 'Open'

  if (balance <= 0 && total > 0) {
    status = 'Closed'
  } else if (received > 0) {
    status = 'Partial'
  }

  const now = new Date()
  const sales = loadLocalData('sales')
  const customerPayments = loadLocalData('customerPayments')
  const receipts = loadLocalData('receipts')

  const saleId = getNextId(sales)

  const transaction = {
    _id: saleId,
    tranDate: new Date(`${form.value.tranDate}T00:00:00`).toISOString(),
    employeeId: form.value.employeeId,
    customerId: form.value.customerId,
    subTotal,
    discount,
    total,
    totalReceived: action === 'hold' ? 0 : received,
    balance: action === 'hold' ? total : balance,
    status: action === 'hold' ? 'Open' : status,
    statusDate: {
      open: status === 'Open' || action === 'hold' ? now.toISOString() : null,
      partial: status === 'Partial' ? now.toISOString() : null,
      closed: status === 'Closed' ? now.toISOString() : null
    },
    branchId: selectedEmployee.value?.branchId || '',
    tranType: form.value.tranType,
    items: cart.value.map(item => ({
      itemId: getProductId(item),
      itemName: getProductName(item),
      qty: Number(item.qty || 0),
      price: Number(item.price || 0),
      amount: Number(item.qty || 0) * Number(item.price || 0)
    }))
  }

  sales.push(transaction)

  if (action !== 'hold' && received > 0) {
    const payment = {
      _id: getNextId(customerPayments),
      saleId,
      customerId: form.value.customerId,
      employeeId: form.value.employeeId,
      amount: received,
      paymentDate: now.toISOString(),
      branchId: selectedEmployee.value?.branchId || '',
      paymentType: 'Sale Payment',
      memo: action === 'pay' ? 'Full payment' : 'Initial sale payment'
    }

    customerPayments.push(payment)

    createReceipt(payment, receipts)
  }

  saveLocalData('sales', sales)
  saveLocalData('customerPayments', customerPayments)
  saveLocalData('receipts', receipts)

  window.dispatchEvent(new Event('sales-updated'))
  window.dispatchEvent(new Event('customer-payments-updated'))
  window.dispatchEvent(new Event('receipts-updated'))

  if (action === 'hold') {
    ElMessage.success('Sale held successfully')
  } else if (action === 'pay') {
    ElMessage.success('Payment and receipt created successfully')
  } else {
    ElMessage.success('Sale and receipt saved successfully')
  }

  clearCart()
}

function save(totals) {
  submitSale(totals, 'save')
}

function pay(totals) {
  submitSale(totals, 'pay')
}

function hold(totals) {
  submitSale(totals, 'hold')
}
</script>

<template>
  <div class="grid h-full min-h-0 w-full min-w-0 grid-cols-1 grid-rows-[minmax(420px,0.9fr)_minmax(420px,1.1fr)] gap-3 overflow-y-auto p-2 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:grid-rows-1 xl:overflow-hidden">
    <section class="min-h-[420px] min-w-0 overflow-hidden xl:min-h-0">
      <ProductPanel
        :products="products"
        :employees="employees"
        :customers="customers"
        :form="form"
        :errors="errors"
        @add="addItem"
      />
    </section>

    <section class="min-h-[420px] min-w-0 overflow-hidden xl:min-h-0">
      <CartPanel
        :items="cart"
        :total-received="Number(form.totalReceived)"
        @save="save"
        @pay="pay"
        @hold="hold"
        @remove="removeItem"
        @update-price="updatePrice"
        @clear="clearCart"
      />
    </section>
  </div>
</template>
