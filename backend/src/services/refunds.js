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
     ORDER BY updated_at ASC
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
      // Razorpay is asking us to slow down. Stop now and continue on the next run.
      if (error.statusCode === 429) {
        console.error('[refunds] Razorpay rate limit reached, will continue on the next run')
        break
      }
      // Any other error affects only this refund. The rest still run.
      console.error(`[refunds] could not check ${order.refund_id}:`, error.message)
    }
  }
  return updated
}