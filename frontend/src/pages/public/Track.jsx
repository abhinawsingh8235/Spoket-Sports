import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Search } from 'lucide-react'
import { trackOrder } from '../../api/orders'
import { formatRupees } from '../../components/Price'
import StatusSteps from '../../components/StatusSteps'
import Button from '../../components/Button'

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

  return (
    <div className="space-y-6 max-w-2xl">
      <section className="bg-card rounded-2xl p-5 sm:p-6 border border-gray-100 shadow-xs space-y-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Track Order</h1>
          <p className="text-gray-600 mt-1">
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
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
            <div>
              <p className="text-sm text-gray-600">Order number</p>
              <h2 className="text-xl font-semibold text-ink">
                {result.order_no}
              </h2>
            </div>
            <span className="inline-block rounded-lg bg-accent text-ink text-sm font-semibold px-3 py-1">
              {result.payment_status === 'paid'
                ? 'Paid online'
                : result.payment_status === 'cash_on_delivery'
                  ? 'Cash on delivery'
                  : 'Pending payment'}
            </span>
          </div>

          <StatusSteps currentStatus={result.status} />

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
