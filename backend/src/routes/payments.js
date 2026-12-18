import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db.js'
import { HttpError } from '../errors.js'
import {
  verifyPaymentSignature,
  verifyWebhookSignature,
  fetchPayment,
  refundPayment,
} from '../services/razorpay.js'

const router = Router()

const verifySchema = z.object({
  order_no: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
})

// Refund events from Razorpay and the status each one sets.
// A refund that already succeeded is never moved back to a lower state.
const REFUND_UPDATES = {
  'refund.created': `UPDATE orders
     SET refund_status = 'initiated', refund_id = ?
     WHERE razorpay_payment_id = ? AND refund_status IN ('none', 'initiated')`,
  'refund.processed': `UPDATE orders
     SET refund_status = 'processed', refund_id = ?
     WHERE razorpay_payment_id = ? AND refund_status <> 'processed'`,
  'refund.failed': `UPDATE orders
     SET refund_status = 'failed', refund_id = ?
     WHERE razorpay_payment_id = ? AND refund_status <> 'processed'`,
}

// Decides what happens to a captured payment for an online order.
// - Pending and on time: mark the order paid.
// - Expired, or paid after the time limit: refund it, once only.
// The expiry job (not this code) sets payment_status to 'expired' and returns the stock.
// db is the pool, or a transaction connection in the webhook. Both have execute().
async function settleCapturedPayment(db, order, paymentId) {
  if (order.payment_status === 'paid') return 'already_paid'

  if (order.payment_status === 'pending' && !order.is_late) {
    const [paid] = await db.execute(
      `UPDATE orders
       SET payment_status = 'paid', razorpay_payment_id = ?
       WHERE id = ? AND payment_status = 'pending'`,
      [paymentId, order.id]
    )
    if (paid.affectedRows === 1) return 'paid'
    // The expiry job got there first, so fall through to the refund.
  }

  // Claim the refund before calling Razorpay, so the browser and the webhook never refund twice.
  const [claim] = await db.execute(
    `UPDATE orders
     SET refund_status = 'initiated', refund_amount = ?, razorpay_payment_id = ?
     WHERE id = ? AND refund_status = 'none' AND payment_status IN ('pending', 'expired')`,
    [order.total, paymentId, order.id]
  )
  if (claim.affectedRows === 0) return 'already_refunded'

  try {
    const refund = await refundPayment(paymentId, order.total)
    await db.execute('UPDATE orders SET refund_id = ? WHERE id = ?', [refund.id, order.id])
  } catch (error) {
    // Release the claim so a retry can make the refund again.
    await db.execute(
      `UPDATE orders
       SET refund_status = 'none', refund_amount = NULL, razorpay_payment_id = NULL
       WHERE id = ? AND refund_status = 'initiated'`,
      [order.id]
    )
    throw error
  }
  return 'refunded'
}

// Message for the customer, based on the real refund status.
function lateOrderMessage(refundStatus) {
  if (refundStatus === 'processed') {
    return 'Your order expired, so your payment has been refunded. Please allow 5–7 working days for the amount to reach your bank account.'
  }
  if (refundStatus === 'failed') {
    return 'Your order expired, and the automatic refund could not be completed. Our team will contact you.'
  }
  return 'Your order has expired. Your payment is being refunded. Please allow 5–7 working days for the amount to reach your bank account.'
}

router.post('/verify', async (req, res) => {
  const body = verifySchema.parse(req.body)

  const [rows] = await pool.query(
    `SELECT id, total, razorpay_order_id, payment_status,
            (expires_at IS NOT NULL AND expires_at <= NOW()) AS is_late
     FROM orders
     WHERE order_no = ? AND payment_method = 'online'
     LIMIT 1`,
    [body.order_no]
  )

  const order = rows[0]
  const failed = new HttpError(400, 'Payment could not be verified.')

  if (
    !order ||
    order.razorpay_order_id !== body.razorpay_order_id ||
    !['pending', 'expired'].includes(order.payment_status)
  ) {
    throw failed
  }

  const valid = verifyPaymentSignature({
    orderId: body.razorpay_order_id,
    paymentId: body.razorpay_payment_id,
    signature: body.razorpay_signature,
  })

  if (!valid) throw failed

  // Fetch the payment from Razorpay (or the order, in mock mode) and check it.
  const payment = await fetchPayment(body.razorpay_payment_id, order)

  if (
    payment.order_id !== order.razorpay_order_id ||
    payment.status !== 'captured' ||
    payment.currency !== 'INR' ||
    payment.amount !== order.total * 100
  ) {
    throw failed
  }

  const result = await settleCapturedPayment(pool, order, body.razorpay_payment_id)

  if (result === 'paid') {
    return res.json({
      payment_status: 'paid',
      refund_status: 'none',
      message: 'Payment successful.',
    })
  }

  if (result === 'refunded' || result === 'already_refunded') {
    // Read the real refund status. It becomes 'processed' only when Razorpay confirms it.
    const [[current]] = await pool.query('SELECT refund_status FROM orders WHERE id = ?', [order.id])
    return res.json({
      payment_status: 'expired',
      refund_status: current.refund_status,
      message: lateOrderMessage(current.refund_status),
    })
  }

  throw failed
})

// Razorpay calls this server-to-server. Raw body is kept by app.js.
router.post('/webhook', async (req, res) => {

    console.log('[WEBHOOK] Request received', {
    eventId: req.get('x-razorpay-event-id'),
    signaturePresent: Boolean(req.get('x-razorpay-signature')),
    bodyIsBuffer: Buffer.isBuffer(req.body),
  })

  const signature = req.get('x-razorpay-signature')
  const eventId = req.get('x-razorpay-event-id')

  if (!Buffer.isBuffer(req.body)) {
    throw new HttpError(400, 'Invalid webhook body.')
  }

  if (!eventId) {
    throw new HttpError(400, 'Missing webhook event ID.')
  }

  console.log('[WEBHOOK] Signature verification starting')

  const valid = verifyWebhookSignature(req.body, signature)
  console.log('[WEBHOOK] Signature valid:', valid)
  if (!valid) {
    throw new HttpError(400, 'Invalid signature')
  }

  let event

  try {
    event = JSON.parse(req.body.toString('utf8'))
  } catch {
    throw new HttpError(400, 'Invalid webhook JSON.')
  }

  if (!event.event) {
    throw new HttpError(400, 'Missing webhook event type.')
  }

  const conn = await pool.getConnection()

  try {
    await conn.beginTransaction()

    try {
      await conn.execute(
        `INSERT INTO razorpay_webhook_events (event_id, event_type)
         VALUES (?, ?)`,
        [eventId, event.event]
      )
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        await conn.rollback()
        return res.json({ ok: true, duplicate: true })
      }
      throw error
    }

    if (event.event === 'payment.captured') {
      const payment = event.payload?.payment?.entity

      if (!payment?.id || !payment?.order_id) {
        throw new HttpError(400, 'Invalid captured payment data.')
      }

      const [orders] = await conn.execute(
        `SELECT id, total, payment_status,
                (expires_at IS NOT NULL AND expires_at <= NOW()) AS is_late
         FROM orders
         WHERE razorpay_order_id = ? AND payment_method = 'online'
         LIMIT 1`,
        [payment.order_id]
      )

      if (!orders.length) {
        throw new HttpError(500, 'Matching online order not found.')
      }

      if (
        payment.currency !== 'INR' ||
        !Number.isInteger(payment.amount) ||
        payment.amount !== orders[0].total * 100
      ) {
        throw new HttpError(400, 'Payment amount or currency does not match the order.')
      }

      await settleCapturedPayment(conn, orders[0], payment.id)
    } else if (REFUND_UPDATES[event.event]) {
      const refund = event.payload?.refund?.entity

      if (!refund?.id || !refund?.payment_id) {
        throw new HttpError(400, 'Invalid refund data.')
      }

      await conn.execute(REFUND_UPDATES[event.event], [refund.id, refund.payment_id])
    }

    await conn.commit()
    res.json({ ok: true })
  } catch (error) {
    await conn.rollback()
    throw error
  } finally {
    conn.release()
  }
})

export default router