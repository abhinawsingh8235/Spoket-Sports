import crypto from 'node:crypto'
import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db.js'
import { HttpError } from '../errors.js'
import { requireAdmin } from '../middleware/auth.js'
import { activePrice, calculateTotals, isCodAllowed } from '../services/pricing.js'
import { createRazorpayOrder, publicKeyId, refundPayment } from '../services/razorpay.js'
import { toOrder } from '../services/mappers.js'

const router = Router()

const ORDER_STATUSES = ['placed', 'confirmed', 'shipped', 'delivered']
const FILTER_STATUSES = [...ORDER_STATUSES, 'cancelled']

// The only forward step allowed from each status. One step at a time.
const NEXT_STATUS = { placed: 'confirmed', confirmed: 'shipped', shipped: 'delivered' }

// Orders can be cancelled only before they ship.
const CANCELLABLE_STATUSES = ['placed', 'confirmed']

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

// Sends one order back to the owner dashboard, in the shape it already reads.
async function sendOrder(res, id) {
  const [order] = await loadOrdersWithItems('WHERE id = ?', [id])
  res.json(order)
}

// Customer tracks an order with its number and phone (both must match).
// Returns the order, payment and refund details, so the page can show each one separately.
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
    payment_method: order.payment_method,
    payment_status: order.payment_status,
    refund_status: order.refund_status,
    refund_amount: order.refund_amount ?? null,
    total: order.total,
    items: items.map((i) => ({ name: i.product_name, qty: i.qty, price: i.unit_price })),
  })
})

// Owner: list orders, optionally one status.
router.get('/', requireAdmin, async (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status : ''
  if (status && !FILTER_STATUSES.includes(status)) {
    throw new HttpError(400, 'Unknown order status.')
  }
  const items = await loadOrdersWithItems(status ? 'WHERE status = ?' : '', status ? [status] : [])
  res.json({ items })
})

// Owner: move an order one step forward. Used by PATCH /:id and PATCH /:id/status.
async function changeStatus(req, res) {
  const id = Number(req.params.id)
  const next = req.body?.status

  if (next === 'cancelled') {
    throw new HttpError(400, 'Use the Cancel Order action to cancel an order.')
  }
  if (!Object.values(NEXT_STATUS).includes(next)) {
    throw new HttpError(400, 'Choose a valid order status.')
  }

  const [rows] = await pool.query('SELECT id, status, payment_status FROM orders WHERE id = ?', [id])
  if (rows.length === 0) throw new HttpError(404, 'Order not found')
  const order = rows[0]

  if (order.status === 'cancelled') throw new HttpError(409, 'A cancelled order cannot be changed.')
  if (order.payment_status === 'expired') throw new HttpError(409, 'An expired order cannot be changed.')
  if (order.payment_status === 'pending') {
    throw new HttpError(409, 'Waiting for online payment. This order cannot move forward yet.')
  }
  if (NEXT_STATUS[order.status] !== next) {
    throw new HttpError(
      409,
      NEXT_STATUS[order.status]
        ? `This order can only move to ${NEXT_STATUS[order.status]} next.`
        : 'This order is already delivered.'
    )
  }
  if (next === 'delivered' && order.payment_status === 'cash_on_delivery') {
    throw new HttpError(409, 'Mark the cash as collected before marking the order delivered.')
  }

  // The status check in the WHERE clause protects against two updates at the same time.
  const [result] = await pool.query('UPDATE orders SET status = ? WHERE id = ? AND status = ?', [
    next,
    id,
    order.status,
  ])
  if (result.affectedRows === 0) {
    throw new HttpError(409, 'The order was just changed. Please refresh and try again.')
  }
  await sendOrder(res, id)
}

router.patch('/:id/status', requireAdmin, changeStatus)
// Kept so the current dashboard keeps working. Same rules as /:id/status.
router.patch('/:id', requireAdmin, changeStatus)

// Owner: mark cash on delivery as collected. Online payments are never changed by hand.
router.patch('/:id/payment', requireAdmin, async (req, res) => {
  const id = Number(req.params.id)
  if (req.body?.payment_status !== 'paid') {
    throw new HttpError(400, 'Only "paid" can be set here.')
  }

  const [rows] = await pool.query('SELECT payment_method, payment_status, status FROM orders WHERE id = ?', [id])
  if (rows.length === 0) throw new HttpError(404, 'Order not found')
  const order = rows[0]

  if (order.status === 'cancelled') throw new HttpError(409, 'A cancelled order cannot be changed.')
  if (order.payment_method !== 'cod') {
    throw new HttpError(409, 'Online payments are updated automatically.')
  }
  if (order.payment_status !== 'cash_on_delivery') {
    throw new HttpError(409, 'This cash payment is already marked as collected.')
  }

  const [result] = await pool.query(
    `UPDATE orders SET payment_status = 'paid'
     WHERE id = ? AND payment_status = 'cash_on_delivery'`,
    [id]
  )
  if (result.affectedRows === 0) {
    throw new HttpError(409, 'The order was just changed. Please refresh and try again.')
  }
  await sendOrder(res, id)
})

// Owner: cancel an order before it ships.
// Stock is returned. A paid online order is refunded in full.
router.post('/:id/cancel', requireAdmin, async (req, res) => {
  const id = Number(req.params.id)
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()

    const [rows] = await conn.query('SELECT * FROM orders WHERE id = ? FOR UPDATE', [id])
    if (rows.length === 0) throw new HttpError(404, 'Order not found')
    const order = rows[0]

    if (!CANCELLABLE_STATUSES.includes(order.status)) {
      throw new HttpError(409, `This order is ${order.status} and cannot be cancelled.`)
    }
    if (order.payment_status === 'expired') {
      throw new HttpError(409, 'This order has expired, so there is nothing to cancel.')
    }
    if (order.payment_method === 'cod' && order.payment_status === 'paid') {
      throw new HttpError(
        409,
        'Cash was already collected for this order. Refunding cash is not supported yet, so it must be handled manually.'
      )
    }

    // Return the stock for every line.
    const [items] = await conn.query(
      'SELECT product_id, qty FROM order_items WHERE order_id = ? AND product_id IS NOT NULL',
      [id]
    )
    for (const item of items) {
      await conn.query('UPDATE products SET stock = stock + ? WHERE id = ?', [item.qty, item.product_id])
    }

    if (order.payment_status === 'paid') {
      // Claim the refund first, so it can't be sent twice.
      const [claim] = await conn.query(
        `UPDATE orders SET refund_status = 'initiated', refund_amount = ?
         WHERE id = ? AND refund_status = 'none'`,
        [order.total, id]
      )
      if (claim.affectedRows === 0) {
        throw new HttpError(409, 'A refund for this order is already in progress.')
      }
      // If this fails, the whole cancellation is rolled back, including the stock.
      const refund = await refundPayment(order.razorpay_payment_id, order.total)
      await conn.query('UPDATE orders SET refund_id = ? WHERE id = ?', [refund.id, id])
    } else if (order.payment_method === 'online') {
      // Unpaid online order: expire it now, so the expiry job does not return its stock a second time.
      await conn.query(`UPDATE orders SET payment_status = 'expired' WHERE id = ?`, [id])
    }

    await conn.query(`UPDATE orders SET status = 'cancelled' WHERE id = ?`, [id])

    await conn.commit()
    await sendOrder(res, id)
  } catch (err) {
    await conn.rollback()
    throw err
  } finally {
    conn.release()
  }
})

export default router