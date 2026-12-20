import apiClient from './client'
import { getMockProducts, readJSON, writeJSON, MOCK_KEYS } from './mockStore'
import { DEFAULT_SETTINGS, calculateOrderTotals, getSettings } from './settings'

const useMock = () => import.meta.env.VITE_USE_MOCK === 'true'

export const ORDER_STATUSES = ['placed', 'confirmed', 'shipped', 'delivered']

export function readMockOrders() {
  const list = readJSON(MOCK_KEYS.orders, [])
  return Array.isArray(list) ? list : []
}

export function writeMockOrders(orders) {
  return writeJSON(MOCK_KEYS.orders, orders)
}

function formatMockOrderNo(seq) {
  const d = new Date()
  const yy = String(d.getFullYear()).slice(-2)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `SPT-${yy}${mm}${dd}-${String(seq).padStart(4, '0')}`
}

export async function createOrder({ customer, items, payment_method }) {
  if (useMock()) {
    const settings = await getSettings().catch(() => DEFAULT_SETTINGS)
    const catalog = getMockProducts()
    const byId = new Map(catalog.map((p) => [p.id, p]))

    const resolvedItems = items.map((entry) => {
      const prod = byId.get(entry.product_id)
      const price = prod
        ? prod.discount_price !== null && prod.discount_price !== undefined
          ? Number(prod.discount_price)
          : Number(prod.price)
        : 0
      return {
        product_id: entry.product_id,
        name: prod ? prod.name : `Product #${entry.product_id}`,
        qty: Number(entry.qty) || 1,
        price,
      }
    })

    const subtotal = resolvedItems.reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    )
    const { total } = calculateOrderTotals(subtotal, settings)

    const existing = readMockOrders()
    const order_no = formatMockOrderNo(existing.length + 1)
    const payment_status =
      payment_method === 'cod' ? 'cash_on_delivery' : 'pending'

    const newOrder = {
      id: Date.now(),
      order_no,
      customer_name: customer.name,
      phone: customer.phone,
      address: `${customer.address}, Pincode: ${customer.pincode}`,
      total,
      payment_method,
      payment_status,
      status: 'placed',
      refund_status: 'none',
      refund_amount: null,
      created_at: new Date().toISOString(),
      items: resolvedItems,
    }

    writeMockOrders([newOrder, ...existing])

    if (payment_method === 'cod') {
      return {
        order_no,
        total,
        payment_status: 'cash_on_delivery',
      }
    }

    return {
      order_no,
      total,
      razorpay: {
        key: 'rzp_test_mock_key',
        razorpay_order_id: `order_mock_${Date.now()}`,
        amount: total * 100,
        currency: 'INR',
      },
    }
  }

  const { data } = await apiClient.post('/orders', {
    customer,
    items,
    payment_method,
  })
  return data
}

// rzp is the response Razorpay Checkout gives on success:
// { razorpay_payment_id, razorpay_order_id, razorpay_signature }.
// The backend checks the signature; it never trusts order_no alone.
export async function verifyPayment(orderNo, rzp = {}) {
  if (useMock()) {
    const existing = readMockOrders()
    const updated = existing.map((o) =>
      o.order_no === orderNo ? { ...o, payment_status: 'paid' } : o
    )
    writeMockOrders(updated)
    return { payment_status: 'paid' }
  }

  const { data } = await apiClient.post('/payments/verify', {
    order_no: orderNo,
    razorpay_payment_id: rzp.razorpay_payment_id,
    razorpay_order_id: rzp.razorpay_order_id,
    razorpay_signature: rzp.razorpay_signature,
  })
  return data
}

export async function trackOrder({ no, phone }) {
  if (useMock()) {
    const existing = readMockOrders()
    const found = existing.find(
      (o) =>
        o.order_no.toLowerCase() === String(no).trim().toLowerCase() &&
        String(o.phone).trim() === String(phone).trim()
    )
    if (!found) {
      const err = new Error('Order not found')
      err.status = 404
      throw err
    }
    return {
      order_no: found.order_no,
      status: found.status,
      payment_status: found.payment_status,
      total: found.total,
      items: found.items,
    }
  }

  const { data } = await apiClient.get('/orders/track', {
    params: { no, phone },
  })
  return data
}

// Admin

function mockUpdate(id, change) {
  const list = readMockOrders()
  const index = list.findIndex((o) => String(o.id) === String(id))
  if (index < 0) throw new Error('Order not found')
  const updated = change(list[index])
  const next = [...list]
  next[index] = updated
  writeMockOrders(next)
  return updated
}

export async function getAdminOrders({ status = '' } = {}) {
  if (useMock()) {
    let items = readMockOrders()
    if (status) items = items.filter((o) => o.status === status)
    return { items }
  }

  const { data } = await apiClient.get('/orders', {
    params: status ? { status } : {},
  })
  return data
}

// Moves an order one step forward: confirmed, shipped or delivered.
export async function updateOrderStatus(id, status) {
  if (useMock()) {
    return mockUpdate(id, (o) => ({ ...o, status }))
  }

  const { data } = await apiClient.patch(`/orders/${id}/status`, { status })
  return data
}

// The owner marks cash on delivery as collected.
export async function markCashCollected(id) {
  if (useMock()) {
    return mockUpdate(id, (o) => ({ ...o, payment_status: 'paid' }))
  }

  const { data } = await apiClient.patch(`/orders/${id}/payment`, {
    payment_status: 'paid',
  })
  return data
}

// Cancels an order. A paid online order is refunded in full by the backend.
export async function cancelOrder(id) {
  if (useMock()) {
    return mockUpdate(id, (o) => {
      if (o.payment_status === 'paid') {
        return { ...o, status: 'cancelled', refund_status: 'processed', refund_amount: o.total }
      }
      if (o.payment_status === 'pending') {
        return { ...o, status: 'cancelled', payment_status: 'expired' }
      }
      return { ...o, status: 'cancelled' }
    })
  }

  const { data } = await apiClient.post(`/orders/${id}/cancel`)
  return data
}