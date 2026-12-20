import { useEffect, useState } from 'react'
import {
  getAdminOrders,
  updateOrderStatus,
  markCashCollected,
  cancelOrder,
  ORDER_STATUSES,
} from '../../api/orders'
import { formatRupees } from '../Price'
import Skeleton from '../Skeleton'

const FILTERS = [
  { value: '', label: 'All orders' },
  ...ORDER_STATUSES.map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) })),
  { value: 'cancelled', label: 'Cancelled' },
]

// Colours show the real state of an order, so each stage looks different.
const STAGE = {
  pending_payment: { label: 'Payment pending', className: 'bg-amber-100 text-amber-900' },
  expired: { label: 'Expired', className: 'bg-gray-200 text-gray-800' },
  cancelled: { label: 'Cancelled', className: 'bg-red-100 text-red-800' },
  placed: { label: 'Placed', className: 'bg-blue-100 text-blue-800' },
  confirmed: { label: 'Confirmed', className: 'bg-purple-100 text-purple-800' },
  shipped: { label: 'Shipped', className: 'bg-indigo-100 text-indigo-800' },
  delivered: { label: 'Delivered', className: 'bg-green-100 text-green-800' },
}

const NEXT_STATUS = { placed: 'confirmed', confirmed: 'shipped', shipped: 'delivered' }

const NEXT_LABEL = {
  placed: 'Mark as confirmed',
  confirmed: 'Mark as shipped',
  shipped: 'Mark as delivered',
}

const REFUND_TEXT = {
  initiated: 'Refund initiated',
  processing: 'Refund processing',
  processed: 'Refund processed',
  failed: 'Refund failed',
}

const buttonBase =
  'min-h-[44px] rounded-xl px-4 font-semibold border-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50'

const inputClass =
  'min-h-[44px] rounded-xl border-2 border-gray-300 bg-white px-3 py-2 text-base focus:border-primary focus:outline-none'

// The stage shown in the badge. Expired and cancelled override the normal order status.
function stageOf(order) {
  if (order.status === 'cancelled') return 'cancelled'
  if (order.payment_status === 'expired') return 'expired'
  if (order.payment_status === 'pending') return 'pending_payment'
  return order.status
}

// The "Order status" line in the details. An expired order is never shown as "Placed".
function orderStatusLabel(order) {
  const key = stageOf(order)
  if (key === 'expired') return 'Expired (payment not received)'
  if (key === 'cancelled') return 'Cancelled'
  if (key === 'pending_payment') return 'Placed, waiting for payment'
  return order.status[0].toUpperCase() + order.status.slice(1)
}

function paymentText(order) {
  if (order.payment_method === 'cod') {
    return order.payment_status === 'paid' ? 'Cash collected' : 'Cash on delivery, not collected yet'
  }
  if (order.payment_status === 'paid') return 'Paid online'
  if (order.payment_status === 'pending') return 'Payment pending'
  return 'Payment expired'
}

// Why the next step is blocked, or '' if it is allowed. Mirrors the backend rules.
function nextStepBlock(order) {
  if (order.status === 'cancelled') return 'Cancelled orders cannot be changed.'
  if (order.payment_status === 'expired') return 'Expired orders cannot be changed.'
  if (order.payment_status === 'pending') return 'Waiting for online payment.'
  if (!NEXT_STATUS[order.status]) return 'This order is already delivered.'
  if (NEXT_STATUS[order.status] === 'delivered' && order.payment_status === 'cash_on_delivery') {
    return 'Collect the cash before marking the order delivered.'
  }
  return ''
}

function canCollectCash(order) {
  return (
    order.payment_method === 'cod' &&
    order.payment_status === 'cash_on_delivery' &&
    order.status !== 'cancelled'
  )
}

function canCancel(order) {
  if (!['placed', 'confirmed'].includes(order.status)) return false
  if (order.payment_status === 'expired') return false
  if (order.payment_method === 'cod' && order.payment_status === 'paid') return false
  return true
}

export default function OrdersTab() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [openId, setOpenId] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)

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

  // Runs one owner action, then reloads so the screen shows the saved state.
  async function run(order, action, fallbackMessage) {
    setBusyId(order.id)
    setError('')
    try {
      await action()
      await load()
    } catch (err) {
      setError(err?.message || fallbackMessage)
    } finally {
      setBusyId(null)
    }
  }

  function moveNext(order) {
    return run(order, () => updateOrderStatus(order.id, NEXT_STATUS[order.status]), 'Could not update the order status.')
  }

  function collectCash(order) {
    return run(order, () => markCashCollected(order.id), 'Could not mark the cash as collected.')
  }

  function confirmCancel() {
    const order = cancelTarget
    setCancelTarget(null)
    return run(order, () => cancelOrder(order.id), 'Could not cancel the order.')
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="order-filter" className="font-semibold">Show</label>
        <select
          id="order-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={inputClass}
        >
          {FILTERS.map((f) => (
            <option key={f.value} value={f.value}>{f.label}</option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}
      {loading && <Skeleton className="h-40" />}
      {!loading && orders.length === 0 && <p className="text-gray-700">No orders here yet.</p>}

      <ul className="space-y-3">
        {orders.map((order) => (
          <OrderRow
            key={order.id}
            order={order}
            open={String(order.id) === String(openId)}
            busy={busyId === order.id}
            onToggle={() => setOpenId(String(order.id) === String(openId) ? null : order.id)}
            onNext={() => moveNext(order)}
            onCollect={() => collectCash(order)}
            onCancelRequest={() => setCancelTarget(order)}
          />
        ))}
      </ul>

      {cancelTarget && (
        <CancelDialog
          order={cancelTarget}
          onKeep={() => setCancelTarget(null)}
          onConfirm={confirmCancel}
        />
      )}
    </section>
  )
}

function OrderRow({ order, open, busy, onToggle, onNext, onCollect, onCancelRequest }) {
  const key = stageOf(order)
  const stage = STAGE[key]
  const block = nextStepBlock(order)
  const hasRefund = order.refund_status && order.refund_status !== 'none'

  // Expired and cancelled orders have no next step, so the button is hidden, not just disabled.
  const showNextButton =
    Boolean(NEXT_LABEL[order.status]) && key !== 'expired' && key !== 'cancelled'

  return (
    <li className="rounded-2xl border border-gray-100 bg-card shadow-xs">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-[44px] w-full flex-col gap-2 p-4 text-left sm:flex-row sm:flex-wrap sm:items-center sm:justify-between cursor-pointer"
      >
        <span className="font-semibold text-ink">{order.order_no}</span>
        <span className="text-sm text-gray-700">{order.customer_name} · {order.phone}</span>
        <span className="font-semibold">{formatRupees(order.total)}</span>
        <span className={`w-fit rounded-md px-2 py-0.5 text-xs font-semibold ${stage.className}`}>
          {stage.label}
        </span>
      </button>

      {open && (
        <div className="space-y-4 border-t border-gray-100 px-4 pb-4 pt-4">
          <div className="grid gap-2 text-sm sm:grid-cols-2">
            <p><span className="font-semibold">Address:</span> {order.address}</p>
            <p><span className="font-semibold">Placed:</span> {new Date(order.created_at).toLocaleString('en-IN')}</p>
            <p><span className="font-semibold">Payment:</span> {paymentText(order)}</p>
            <p><span className="font-semibold">Order status:</span> {orderStatusLabel(order)}</p>
            {hasRefund && (
              <p className="sm:col-span-2 rounded-xl bg-purple-50 px-3 py-2">
                <span className="font-semibold">Refund:</span> {REFUND_TEXT[order.refund_status]}
                {order.refund_amount ? ` · ${formatRupees(order.refund_amount)}` : ''}
                {order.refund_id ? ` · ${order.refund_id}` : ''}
              </p>
            )}
          </div>

          <ul className="space-y-1 text-sm">
            {(order.items || []).map((item, idx) => (
              <li key={idx} className="flex justify-between gap-3">
                <span>{item.name} × {item.qty}</span>
                <span>{formatRupees(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2">
            {showNextButton && (
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={onNext}
                  disabled={busy || Boolean(block)}
                  className={`${buttonBase} border-primary bg-primary text-white`}
                >
                  {NEXT_LABEL[order.status]}
                </button>
                {block && <p className="text-xs text-gray-600">{block}</p>}
              </div>
            )}

            {canCollectCash(order) && (
              <button
                type="button"
                onClick={onCollect}
                disabled={busy}
                className={`${buttonBase} border-primary bg-white text-primary`}
              >
                Mark cash collected
              </button>
            )}

            {canCancel(order) && (
              <button
                type="button"
                onClick={onCancelRequest}
                disabled={busy}
                className={`${buttonBase} border-red-600 bg-white text-red-700`}
              >
                Cancel order
              </button>
            )}
          </div>
        </div>
      )}
    </li>
  )
}

function CancelDialog({ order, onKeep, onConfirm }) {
  const paid = order.payment_status === 'paid'

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onKeep()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onKeep])

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      onClick={onKeep}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-order-title"
        className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="cancel-order-title" className="text-lg font-semibold text-ink">
          Cancel order {order.order_no}?
        </h2>
        <p className="mt-2 text-sm text-gray-700">
          {paid
            ? `The payment of ${formatRupees(order.total)} will be refunded in full to the customer's original payment method. Bank credit usually takes 5–7 working days.`
            : 'The order will be cancelled and its items will be returned to stock.'}
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onKeep} autoFocus className={`${buttonBase} border-gray-300 bg-white text-ink`}>
            Keep order
          </button>
          <button type="button" onClick={onConfirm} className={`${buttonBase} border-red-600 bg-red-600 text-white`}>
            Yes, cancel order
          </button>
        </div>
      </div>
    </div>
  )
}