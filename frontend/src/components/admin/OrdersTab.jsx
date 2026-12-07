import { useEffect, useState } from 'react'
import { getAdminOrders, updateOrderStatus, ORDER_STATUSES } from '../../api/orders'
import { formatRupees } from '../Price'
import Skeleton from '../Skeleton'

const PAYMENT_LABEL = {
  paid: 'Paid online',
  pending: 'Payment pending',
  cash_on_delivery: 'Cash on delivery',
}

const inputClass =
  'min-h-[44px] rounded-xl border-2 border-gray-300 bg-white px-3 py-2 text-base focus:border-primary focus:outline-none'

export default function OrdersTab() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [savingId, setSavingId] = useState(null)

  async function load(filter = statusFilter) {
    setError('')
    try {
      const data = await getAdminOrders({ status: filter })
      setOrders(data.items || [])
    } catch {
      setError('Could not load orders.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(statusFilter)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter])

  const selected = orders.find((o) => String(o.id) === String(selectedId)) || null

  async function handleStatusChange(order, nextStatus) {
    setSavingId(order.id)
    setError('')
    try {
      await updateOrderStatus(order.id, nextStatus)
      await load()
    } catch (err) {
      setError(err?.message || 'Could not update the order status.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="order-filter" className="font-semibold">Show</label>
        <select id="order-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputClass}>
          <option value="">All orders</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {error && <p role="alert" className="text-sm text-danger font-semibold">{error}</p>}
      {loading && <Skeleton className="h-40" />}
      {!loading && orders.length === 0 && (
        <p className="text-gray-700">No orders yet.</p>
      )}

      <ul className="space-y-3">
        {orders.map((o) => {
          const open = String(o.id) === String(selectedId)
          return (
            <li key={o.id} className="bg-card rounded-2xl border border-gray-100 shadow-xs">
              <button
                type="button"
                onClick={() => setSelectedId(open ? null : o.id)}
                aria-expanded={open}
                className="w-full text-left p-4 min-h-[44px] flex flex-wrap items-center justify-between gap-2 cursor-pointer"
              >
                <span className="font-semibold text-ink">{o.order_no}</span>
                <span className="text-sm text-gray-700">{o.customer_name} · {o.phone}</span>
                <span className="font-semibold">{formatRupees(o.total)}</span>
                <span className="text-xs font-semibold rounded-md bg-accent text-ink px-2 py-0.5 capitalize">{o.status}</span>
              </button>

              {open && selected && (
                <div className="px-4 pb-4 space-y-4 border-t border-gray-100 pt-4">
                  <div className="grid gap-2 text-sm sm:grid-cols-2">
                    <p><span className="font-semibold">Address:</span> {selected.address}</p>
                    <p><span className="font-semibold">Payment:</span> {PAYMENT_LABEL[selected.payment_status] || selected.payment_status}</p>
                    <p><span className="font-semibold">Placed:</span> {new Date(selected.created_at).toLocaleString('en-IN')}</p>
                  </div>

                  <ul className="text-sm space-y-1">
                    {(selected.items || []).map((item, idx) => (
                      <li key={idx} className="flex justify-between gap-3">
                        <span>{item.name} × {item.qty}</span>
                        <span>{formatRupees(item.price * item.qty)}</span>
                      </li>
                    ))}
                  </ul>

                  <div>
                    <label htmlFor={`status-${o.id}`} className="block font-semibold mb-1">Order status</label>
                    <select
                      id={`status-${o.id}`}
                      value={selected.status}
                      disabled={savingId === o.id}
                      onChange={(e) => handleStatusChange(selected, e.target.value)}
                      className={inputClass}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
