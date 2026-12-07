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

// Called by the browser after Razorpay says "success".
// Paid only when Razorpay's signature checks out.
router.post('/verify', async (req, res) => {
  const body = verifySchema.parse(req.body)
  const [rows] = await pool.query('SELECT id, razorpay_order_id FROM orders WHERE order_no = ?', [
    body.order_no,
  ])
  const order = rows[0]
  const failed = new HttpError(400, 'Payment could not be verified.')
  if (!order || order.razorpay_order_id !== body.razorpay_order_id) throw failed

  const valid = verifyPaymentSignature({
    orderId: body.razorpay_order_id,
    paymentId: body.razorpay_payment_id,
    signature: body.razorpay_signature,
  })
  if (!valid) throw failed

  await pool.query(
    "UPDATE orders SET payment_status = 'paid', razorpay_payment_id = ? WHERE id = ?",
    [body.razorpay_payment_id, order.id]
  )
  res.json({ payment_status: 'paid' })
})

// Razorpay calls this server-to-server. Raw body is kept by app.js.
router.post('/webhook', async (req, res) => {
  const valid = verifyWebhookSignature(req.body, req.get('x-razorpay-signature'))
  if (!valid) throw new HttpError(400, 'Invalid signature')

  const event = JSON.parse(req.body.toString('utf8'))
  if (event.event === 'payment.captured') {
    const payment = event.payload?.payment?.entity
    if (payment?.order_id) {
      await pool.query(
        "UPDATE orders SET payment_status = 'paid', razorpay_payment_id = ? WHERE razorpay_order_id = ?",
        [payment.id, payment.order_id]
      )
    }
  }
  res.json({ ok: true })
})

export default router
