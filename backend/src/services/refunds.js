import { pool } from '../db.js'
import { fetchRefund } from './razorpay.js'

// Razorpay's refund status -> our refund_status.
// Anything not yet final (for example "pending") is shown as "processing".
function mapRefundStatus(status) {
  if (status === 'processed') return 'processed'
  if (status === 'failed') return 'failed'
  return 'processing'
}

// Asks Razorpay about refunds still in progress and updates the database.
// Webhooks are the fast path; this is the backup. Returns how many orders changed.
export async function syncPendingRefunds() {
  const [orders] = await pool.query(
    `SELECT id, refund_id FROM orders
     WHERE refund_status IN ('initiated', 'processing') AND refund_id IS NOT NULL
     LIMIT 100`
  )

  let updated = 0
  for (const order of orders) {
    try {
      const refund = await fetchRefund(order.refund_id)
      const [result] = await pool.query(
        `UPDATE orders SET refund_status = ?
         WHERE id = ? AND refund_status IN ('initiated', 'processing')`,
        [mapRefundStatus(refund.status), order.id]
      )
      updated += result.affectedRows
    } catch (error) {
      // One failed lookup must not stop the others. It is retried on the next run.
      console.error(`[refunds] could not check ${order.refund_id}:`, error.message)
    }
  }
  return updated
}