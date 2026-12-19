import 'dotenv/config'
import app from './app.js'
import { config } from './config.js'
import { expireUnpaidOrders } from './services/expiry.js'
import { syncPendingRefunds } from './services/refunds.js'

if (!config.jwtSecret || config.jwtSecret.length < 32) {
  console.error('JWT_SECRET must be set in .env and be at least 32 characters.')
  process.exit(1)
}

// Checks for expired unpaid orders once a minute.
const EXPIRY_CHECK_MS = 60 * 1000

// Asks Razorpay about refunds still in progress every 5 minutes.
const REFUND_SYNC_MS = 5 * 60 * 1000

async function runExpiry() {
  try {
    const count = await expireUnpaidOrders()
    if (count > 0) console.log(`[expiry] expired ${count} unpaid order(s), stock returned`)
  } catch (error) {
    console.error('[expiry] check failed:', error.message)
  }
}

async function runRefundSync() {
  try {
    const count = await syncPendingRefunds()
    if (count > 0) console.log(`[refunds] updated ${count} refund status(es) from Razorpay`)
  } catch (error) {
    console.error('[refunds] sync failed:', error.message)
  }
}

app.listen(config.port, () => {
  console.log(`SPOKET API running on http://localhost:${config.port}`)
  runExpiry()
  setInterval(runExpiry, EXPIRY_CHECK_MS)
  runRefundSync()
  setInterval(runRefundSync, REFUND_SYNC_MS)
})