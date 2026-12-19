import crypto from 'node:crypto'
import Razorpay from 'razorpay'
import { config } from '../config.js'
import { HttpError } from '../errors.js'

let client = null
function getClient() {
  if (!client) {
    client = new Razorpay({
      key_id: config.razorpay.keyId,
      key_secret: config.razorpay.keySecret,
    })
  }
  return client
}

export function publicKeyId() {
  return config.razorpay.mock ? 'rzp_test_mock_key' : config.razorpay.keyId
}

// amount is in whole rupees; Razorpay wants paise.
export async function createRazorpayOrder({ amountRupees, receipt }) {
  if (config.razorpay.mock) {
    return { id: `order_mock_${crypto.randomBytes(8).toString('hex')}` }
  }
  if (!config.razorpay.keyId || !config.razorpay.keySecret) {
    throw new HttpError(503, 'Online payment is not set up yet. Please pay on delivery.')
  }
  return getClient().orders.create({
    amount: amountRupees * 100,
    currency: 'INR',
    receipt,
  })
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a))
  const bufB = Buffer.from(String(b))
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB)
}

// Razorpay Checkout signs "order_id|payment_id" with the key secret.
export function verifyPaymentSignature({ orderId, paymentId, signature }) {
  const expected = crypto
    .createHmac('sha256', config.razorpay.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex')
  return safeEqual(expected, signature || '')
}

// Webhooks sign the raw request body with the webhook secret.
export function verifyWebhookSignature(rawBody, signature) {
  const expected = crypto
    .createHmac('sha256', config.razorpay.webhookSecret)
    .update(rawBody)
    .digest('hex')
  return safeEqual(expected, signature || '')
}

// Asks Razorpay for the payment so we check its real status, amount and currency.
// Mock mode has no Razorpay, so the payment is built from the order itself.
export async function fetchPayment(paymentId, order) {
  if (config.razorpay.mock) {
    return {
      id: paymentId,
      order_id: order.razorpay_order_id,
      status: 'captured',
      currency: 'INR',
      amount: order.total * 100,
    }
  }
  return getClient().payments.fetch(paymentId)
}

// Refunds a captured payment in full. amount is in whole rupees.
export async function refundPayment(paymentId, amountRupees) {
  if (config.razorpay.mock) {
    return { id: `rfnd_mock_${crypto.randomBytes(8).toString('hex')}` }
  }
  return getClient().payments.refund(paymentId, {
    amount: amountRupees * 100,
    speed: 'normal',
  })
}

// Asks Razorpay for the current state of one refund (status: pending, processed or failed).
export async function fetchRefund(refundId) {
  if (config.razorpay.mock) {
    return { id: refundId, status: 'processed' }
  }
  return getClient().refunds.fetch(refundId)
}