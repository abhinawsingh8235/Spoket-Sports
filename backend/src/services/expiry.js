import { pool } from '../db.js'

// Orders created before the expiry timer existed have no expires_at.
// They are expired once they are older than this many minutes.
const FALLBACK_HOLD_MINUTES = 20

// Expires unpaid online orders whose hold time has passed, and returns their stock.
// Everything happens in one transaction. Returns how many orders were expired.
export async function expireUnpaidOrders() {
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()

    const [orders] = await conn.query(
      `SELECT id FROM orders
       WHERE payment_method = 'online'
         AND payment_status = 'pending'
         AND (
           (expires_at IS NOT NULL AND expires_at <= NOW())
           OR (expires_at IS NULL AND created_at <= NOW() - INTERVAL ? MINUTE)
         )
       FOR UPDATE`,
      [FALLBACK_HOLD_MINUTES]
    )

    if (orders.length === 0) {
      await conn.commit()
      return 0
    }

    const ids = orders.map((o) => o.id)

    const [lines] = await conn.query(
      `SELECT product_id, SUM(qty) AS qty
       FROM order_items
       WHERE order_id IN (?) AND product_id IS NOT NULL
       GROUP BY product_id`,
      [ids]
    )
    for (const line of lines) {
      await conn.query('UPDATE products SET stock = stock + ? WHERE id = ?', [line.qty, line.product_id])
    }

    // The "pending" check makes sure a payment that just arrived is not expired by mistake.
    await conn.query(
      `UPDATE orders SET payment_status = 'expired'
       WHERE id IN (?) AND payment_status = 'pending'`,
      [ids]
    )

    await conn.commit()
    return ids.length
  } catch (error) {
    await conn.rollback()
    throw error
  } finally {
    conn.release()
  }
}