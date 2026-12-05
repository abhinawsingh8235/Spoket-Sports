import apiClient from './client'
import { MOCK_PRODUCTS } from '../mock/products'
import { DEFAULT_SETTINGS, calculateOrderTotals, getSettings } from './settings'

const useMock = () => import.meta.env.VITE_USE_MOCK === 'true'
const MOCK_ORDERS_KEY = 'spoket_mock_orders'

export function readMockOrders() {
  try {
    const raw = localStorage.getItem(MOCK_ORDERS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function writeMockOrders(orders) {
  try {
    localStorage.setItem(MOCK_ORDERS_KEY, JSON.stringify(orders))
  } catch {
    // Ignore storage errors
  }
}

function getMockProductsPool() {
  try {
    const raw = localStorage.getItem('spoket_mock_products')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // Ignore storage errors
  }
  return MOCK_PRODUCTS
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
    const catalog = getMockProductsPool()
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

export async function verifyPayment(orderNo) {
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
