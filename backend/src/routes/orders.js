import crypto from 'node:crypto'
import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db.js'
import { HttpError } from '../errors.js'
import { requireAdmin } from '../middleware/auth.js'
import { activePrice, calculateTotals, isCodAllowed } from '../services/pricing.js'
import { createRazorpayOrder, publicKeyId } from '../services/razorpay.js'
import { toOrder } from '../services/mappers.js'

const router = Router()

const ORDER_STATUSES = ['placed', 'confirmed', 'shipped', 'delivered']

// Unpaid online orders hold their stock for this many minutes.
const ONLINE_HOLD_MINUTES = 20

const createSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(1, 'Full name is required.').max(120),
    phone: z.string().trim().regex(/^\d{10}$/, 'Enter a valid 10-digit phone number.'),
    address: z.string().trim().min(5, 'Delivery address is required.').max(400),
    pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode.'),
  }),
  items: z
    .array(
      z.object({
        product_id: z.coerce.number().int().positive(),
        qty: z.coerce.number().int().min(1, 'Quantity must be at least 1.').max(10, 'You can order up to 10 of one item.'),
      })
    )
    .min(1, 'Your cart is empty.')
    .max(50),
  payment_method: z.enum(['online', 'cod'], { message: 'Choose a payment method.' }),
})

// The same product twice in the cart becomes one line.
function mergeItems(items) {
  const merged = new Map()
  for (const item of items) {
    merged.set(item.product_id, (merged.get(item.product_id) || 0) + item.qty)
  }
  return merged
}

function makeOrderNo(id) {
  const d = new Date()
  const yy = String(d.getFullYear()).slice(-2)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `SPT-${yy}${mm}${dd}-${String(id).padStart(4, '0')}`
}

// Customer places an order. Prices, totals and stock are checked here, never taken from the browser.
router.post('/', async (req, res) => {
  const body = createSchema.parse(req.body)
  const merged = mergeItems(body.items)
  const ids = [...merged.keys()]

  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()

    const [products] = await conn.query(
      'SELECT id, name, price, discount_price, stock FROM products WHERE id IN (?) AND is_active = 1 FOR UPDATE',
      [ids]
    )
    if (products.length !== ids.length) {
      throw new HttpError(400, 'Some items in your cart are no longer available. Please review your cart.')
    }

    let subtotal = 0
    const lines = []
    for (const product of products) {
      const qty = merged.get(product.id)
      if (qty > product.stock) {
        throw new HttpError(
          409,
          product.stock === 0
            ? `${product.name} is out of stock.`
            : `Only ${product.stock} left of ${product.name}.`
        )
      }
      const price = activePrice(product)
      subtotal += price * qty
      lines.push({ product_id: product.id, name: product.name, price, qty })
    }

    const [settingsRows] = await conn.query('SELECT * FROM settings WHERE id = 1')
    const settings = settingsRows[0]
    const totals = calculateTotals(subtotal, settings)

    if (body.payment_method === 'cod' && !isCodAllowed(totals.total, settings)) {
      throw new HttpError(400, 'Cash on delivery is not available for this order amount.')
    }

    const paymentStatus = body.payment_method === 'cod' ? 'cash_on_delivery' : 'pending'
    const c = body.customer
    // Only unpaid online orders get an expiry time. It is set by the database clock (NOW()).
    const [inserted] = await conn.query(
      `INSERT INTO orders (order_no, customer_name, phone, address, pincode, subtotal,
         delivery_charge, total, payment_method, payment_status, status, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'placed',
         IF(? = 'online', DATE_ADD(NOW(), INTERVAL ? MINUTE), NULL))`,
      [
        `TMP-${crypto.randomUUID()}`,
        c.name,
        c.phone,
        c.address,
        c.pincode,
        totals.subtotal,
        totals.deliveryCharge,
        totals.total,
        body.payment_method,
        paymentStatus,
        body.payment_method,
        ONLINE_HOLD_MINUTES,
      ]
    )
    const orderId = inserted.insertId
    const orderNo = makeOrderNo(orderId)
    await conn.query('UPDATE orders SET order_no = ? WHERE id = ?', [orderNo, orderId])

    for (const line of lines) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, product_name, unit_price, qty) VALUES (?, ?, ?, ?, ?)',
        [orderId, line.product_id, line.name, line.price, line.qty]
      )
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [line.qty, line.product_id])
    }

    const response = { order_no: orderNo, total: totals.total }
    if (body.payment_method === 'cod') {
      response.payment_status = 'cash_on_delivery'
    } else {
      const rzOrder = await createRazorpayOrder({ amountRupees: totals.total, receipt: orderNo })
      await conn.query('UPDATE orders SET razorpay_order_id = ? WHERE id = ?', [rzOrder.id, orderId])
      response.payment_status = 'pending'
      response.razorpay = {
        key: publicKeyId(),
        razorpay_order_id: rzOrder.id,
        amount: totals.total * 100,
        currency: 'INR',
      }
    }

    await conn.commit()
    res.status(201).json(response)
  } catch (err) {
    await conn.rollback()
    throw err
  } finally {
    conn.release()
  }
})

async function loadOrdersWithItems(whereSql, params) {
  const [orders] = await pool.query(
    `SELECT * FROM orders ${whereSql} ORDER BY id DESC`,
    params
  )
  if (orders.length === 0) return []
  const [items] = await pool.query('SELECT * FROM order_items WHERE order_id IN (?) ORDER BY id', [
    orders.map((o) => o.id),
  ])
  return orders.map((o) => toOrder(o, items.filter((i) => i.order_id === o.id)))
}

// Customer tracks an order with its number and phone (both must match).
router.get('/track', async (req, res) => {
  const no = typeof req.query.no === 'string' ? req.query.no.trim() : ''
  const phone = typeof req.query.phone === 'string' ? req.query.phone.trim() : ''
  if (!no || !phone) throw new HttpError(404, 'Order not found')

  const [rows] = await pool.query('SELECT * FROM orders WHERE order_no = ? AND phone = ?', [no, phone])
  if (rows.length === 0) throw new HttpError(404, 'Order not found')

  const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ? ORDER BY id', [rows[0].id])
  const order = rows[0]
  res.json({
    order_no: order.order_no,
    status: order.status,
    payment_status: order.payment_status,
    total: order.total,
    items: items.map((i) => ({ name: i.product_name, qty: i.qty, price: i.unit_price })),
  })
})

// Owner: list orders, optionally one status.
router.get('/', requireAdmin, async (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status : ''
  if (status && !ORDER_STATUSES.includes(status)) {
    throw new HttpError(400, 'Unknown order status.')
  }
  const items = await loadOrdersWithItems(status ? 'WHERE status = ?' : '', status ? [status] : [])
  res.json({ items })
})

// Owner: change an order's status.
router.patch('/:id', requireAdmin, async (req, res) => {
  const status = req.body?.status
  if (!ORDER_STATUSES.includes(status)) {
    throw new HttpError(400, 'Choose a valid order status.')
  }
  const [result] = await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, Number(req.params.id)])
  if (result.affectedRows === 0) throw new HttpError(404, 'Order not found')
  const [order] = await loadOrdersWithItems('WHERE id = ?', [Number(req.params.id)])
  res.json(order)
})

export default router