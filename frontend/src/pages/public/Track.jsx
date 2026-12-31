import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Search } from 'lucide-react'
import { trackOrder } from '../../api/orders'
import { formatRupees } from '../../components/Price'
import StatusSteps from '../../components/StatusSteps'
import Button from '../../components/Button'

const ORDER_LABEL = {
  placed: 'Placed',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

// Which view the progress area shows: normal steps, cancelled, or expired.
function stageOf(order) {
  if (order.status === 'cancelled') return 'cancelled'
  if (order.payment_status === 'expired') return 'expired'
  return 'progress'
}

// The order line. An expired order says "Expired", never "Placed".
function orderLabel(order) {
  if (stageOf(order) === 'expired') return 'Expired'
  return ORDER_LABEL[order.status] || order.status
}

function paymentLabel(order) {
  if (order.payment_status === 'paid') {
    return order.payment_method === 'cod' ? 'Cash collected' : 'Paid online'
  }
  if (order.payment_status === 'cash_on_delivery') return 'Cash on delivery'
  if (order.payment_status === 'pending') return 'Payment pending'
  if (order.payment_status === 'expired') return 'Payment not received'
  return order.payment_status
}

const REFUND_LABEL = {
  initiated: 'Refund Initiated',
  processing: 'Refund Processing',
  processed: 'Refund Processed',
  failed: 'Refund Failed',
}

const REFUND_BADGE = {
  initiated: 'bg-purple-100 text-purple-800',
  processing: 'bg-purple-100 text-purple-800',
  processed: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
}

// Customer-facing refund message, with the amount and the bank timing.
function refundMessage(order) {
  const amount = formatRupees(order.refund_amount ?? order.total)
  switch (order.refund_status) {
    case 'initiated':
      return `We have started your refund of ${amount}. It usually reaches your bank in 5–7 working days.`
    case 'processing':
      return `Your refund of ${amount} is being processed. It usually takes 5–7 working days to reach your bank.`
    case 'processed':
      return `Your refund of ${amount} has been sent to your original payment method. Bank credit usually takes 5–7 working days.`
    case 'failed':
      return 'The automatic refund could not be completed. Our team will contact you.'
    default:
      return null
  }
}

function StatusRow({ label, value, badgeClass }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">{label}</p>
      {badgeClass ? (
        <span className={`mt-1 inline-block rounded-md px-2 py-0.5 text-sm font-semibold ${badgeClass}`}>
          {value}
        </span>
      ) : (
        <p className="mt-1 font-semibold text-ink">{value}</p>
      )}
    </div>
  )
}

export default function Track() {
  const location = useLocation()
  const [orderNo, setOrderNo] = useState(location.state?.orderNo || '')
  const [phone, setPhone] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setFieldError('')
    setNotFound(false)

    const cleanNo = orderNo.trim()
    const cleanPhone = phone.trim()

    if (!cleanNo || !/^\d{10}$/.test(cleanPhone)) {
      setFieldError('Enter both your order number and 10-digit phone number.')
      return
    }

    setLoading(true)
    try {
      const data = await trackOrder({ no: cleanNo, phone: cleanPhone })
      setResult(data)
    } catch {
      setResult(null)
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }

  const hasRefund = result?.refund_status && result.refund_status !== 'none'

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <section className="bg-white rounded-[14px] p-6 sm:p-8 border border-border space-y-5">
        <div>
          <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
            Track Order
          </h1>
          <p className="text-sm text-muted mt-1">
            Enter your order number and the 10-digit phone number used at checkout.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="track-order-no"
                className="block text-sm font-semibold text-ink mb-1.5"
              >
                Order number
              </label>
              <input
                id="track-order-no"
                type="text"
                required
                value={orderNo}
                onChange={(e) => setOrderNo(e.target.value)}
                placeholder="e.g. SPT-261202-0001"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 bg-white text-base text-ink"
              />
            </div>

            <div>
              <label
                htmlFor="track-phone"
                className="block text-sm font-semibold text-ink mb-1.5"
              >
                Phone number
              </label>
              <input
                id="track-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit phone"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 bg-white text-base text-ink"
              />
            </div>
          </div>

          {fieldError && (
            <p className="text-sm text-danger font-semibold">{fieldError}</p>
          )}

          <Button type="submit" variant="primary" disabled={loading}>
            <Search className="w-5 h-5" aria-hidden="true" />
            <span>{loading ? 'Checking...' : 'Track'}</span>
          </Button>
        </form>
      </section>

      {notFound && (
        <section
          role="status"
          className="bg-card rounded-2xl p-6 border border-gray-100 shadow-xs text-center"
        >
          <p className="text-lg font-semibold text-ink">Order not found</p>
          <p className="text-gray-600 mt-1">
            Please double-check your order number and phone number.
          </p>
        </section>
      )}

      {result && (
        <section className="bg-card rounded-2xl p-5 sm:p-6 border border-gray-100 shadow-xs space-y-5">
          <div className="border-b border-gray-100 pb-3">
            <p className="text-sm text-gray-600">Order number</p>
            <h2 className="text-xl font-semibold text-ink">{result.order_no}</h2>
          </div>

          <div className={`grid gap-3 ${hasRefund ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
            <StatusRow label="Order" value={orderLabel(result)} />
            <StatusRow label="Payment" value={paymentLabel(result)} />
            {hasRefund && (
              <StatusRow
                label="Refund"
                value={REFUND_LABEL[result.refund_status]}
                badgeClass={REFUND_BADGE[result.refund_status]}
              />
            )}
          </div>

          {hasRefund && (
            <p className="rounded-xl bg-purple-50 px-4 py-3 text-sm text-ink">
              {refundMessage(result)}
            </p>
          )}

          <StatusSteps currentStatus={result.status} stage={stageOf(result)} />

          <div className="border-t border-gray-100 pt-4 space-y-2">
            <h3 className="font-semibold text-base text-ink">Items</h3>
            <ul className="divide-y divide-gray-100">
              {(result.items || []).map((item, idx) => (
                <li
                  key={idx}
                  className="py-2 flex justify-between gap-3 text-base"
                >
                  <span className="text-ink">
                    {item.name} × {item.qty}
                  </span>
                  <span className="font-semibold text-ink shrink-0">
                    {formatRupees(item.price * item.qty)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="border-t border-gray-200 pt-3 flex justify-between text-lg font-semibold text-ink">
              <span>Total</span>
              <span>{formatRupees(result.total)}</span>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}