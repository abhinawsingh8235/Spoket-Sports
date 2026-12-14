import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db.js'
import { HttpError } from '../errors.js'
import { verifyPaymentSignature, verifyWebhookSignature } from '../services/razorpay.js'

const router = Router()

const verifySchema = z.object({
  order_no: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
})

// // Called by the browser after Razorpay says "success".
// // Paid only when Razorpay's signature checks out.
// router.post('/verify', async (req, res) => {
//   const body = verifySchema.parse(req.body)
//   const [rows] = await pool.query('SELECT id, razorpay_order_id FROM orders WHERE order_no = ?', [
//     body.order_no,
//   ])
//   const order = rows[0]
//   const failed = new HttpError(400, 'Payment could not be verified.')
//   if (!order || order.razorpay_order_id !== body.razorpay_order_id) throw failed

//   const valid = verifyPaymentSignature({
//     orderId: body.razorpay_order_id,
//     paymentId: body.razorpay_payment_id,
//     signature: body.razorpay_signature,
//   })
//   if (!valid) throw failed

//   await pool.query(
//     "UPDATE orders SET payment_status = 'paid', razorpay_payment_id = ? WHERE id = ?",
//     [body.razorpay_payment_id, order.id]
//   )
//   res.json({ payment_status: 'paid' })
// })


router.post('/verify', async (req, res) => {
  const body = verifySchema.parse(req.body)

  const [rows] = await pool.query(
    `SELECT id, total, razorpay_order_id, payment_status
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
    order.payment_status !== 'pending'
  ) {
    throw failed
  }

  const valid = verifyPaymentSignature({
    orderId: body.razorpay_order_id,
    paymentId: body.razorpay_payment_id,
    signature: body.razorpay_signature,
  })

  if (!valid) throw failed

  // Fetch payment details directly from Razorpay.
  const payment = await getRazorpayPayment(body.razorpay_payment_id)

  if (
    payment.order_id !== order.razorpay_order_id ||
    payment.status !== 'captured' ||
    payment.currency !== 'INR' ||
    payment.amount !== order.total * 100
  ) {
    throw failed
  }

  await pool.query(
    `UPDATE orders
     SET payment_status = 'paid', razorpay_payment_id = ?
     WHERE id = ? AND payment_status = 'pending'`,
    [body.razorpay_payment_id, order.id]
  )

  res.json({ payment_status: 'paid' })
})


//// Razorpay calls this server-to-server. Raw body is kept by app.js.
// router.post('/webhook', async (req, res) => {

//   console.log('[Webhook] Request received from Razorpay')
//   console.log(
//     '[Webhook] Body is Buffer:', Buffer.isBuffer(req.body),
//     '| Signature header present:', Boolean(req.get('x-razorpay-signature'))
//   )
//   console.log(
//   '[Webhook] Secret configured:',
//   Boolean(process.env.RAZORPAY_WEBHOOK_SECRET)
//   )

//   const valid = verifyWebhookSignature(req.body, req.get('x-razorpay-signature'))

//   console.log('[Webhook] Signature valid:', valid)

//   if (!valid) throw new HttpError(400, 'Invalid signature')

//   const event = JSON.parse(req.body.toString('utf8'))

//   console.log('[Webhook] Event received:', event.event)

//   if (event.event === 'payment.captured') {
//     const payment = event.payload?.payment?.entity
//     if (payment?.order_id) {
//       await pool.query(
//         "UPDATE orders SET payment_status = 'paid', razorpay_payment_id = ? WHERE razorpay_order_id = ?",
//         [payment.id, payment.order_id]
//       )
//     }
//   }
//   res.json({ ok: true })
// })


router.post('/webhook', async (req, res) => {
  const signature = req.get('x-razorpay-signature')
  const eventId = req.get('x-razorpay-event-id')

  if (!Buffer.isBuffer(req.body)) {
    throw new HttpError(400, 'Invalid webhook body.')
  }

  if (!eventId) {
    throw new HttpError(400, 'Missing webhook event ID.')
  }

  const valid = verifyWebhookSignature(req.body, signature)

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
        `SELECT id, total, payment_status FROM orders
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

      await conn.execute(
        `UPDATE orders
         SET payment_status = 'paid', razorpay_payment_id = ?
         WHERE id = ?`,
        [payment.id, orders[0].id]
      )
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
