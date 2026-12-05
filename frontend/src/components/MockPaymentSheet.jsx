import { ShieldCheck, X } from 'lucide-react'
import { formatRupees } from './Price'
import Button from './Button'

export default function MockPaymentSheet({
  open,
  orderNo,
  amountPaise,
  customerName,
  customerPhone,
  processing,
  onSuccess,
  onCancel,
}) {
  if (!open) return null

  const amountRupees = Math.round((Number(amountPaise) || 0) / 100)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mock-rzp-title"
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
    >
      <div className="bg-card rounded-2xl max-w-md w-full overflow-hidden shadow-xl border border-gray-200">
        <div className="bg-primary text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-accent" aria-hidden="true" />
            <div>
              <p id="mock-rzp-title" className="font-semibold text-base">
                SPOKET SPORTS (Mock Razorpay)
              </p>
              <p className="text-xs text-white/90">Order {orderNo}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={processing}
            aria-label="Dismiss payment"
            className="w-11 h-11 rounded-xl flex items-center justify-center hover:bg-white/15 cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-xl bg-bg p-4 space-y-1.5 text-sm sm:text-base">
            <div className="flex justify-between">
              <span className="text-gray-600">Payable amount</span>
              <span className="font-semibold text-lg text-ink">
                {formatRupees(amountRupees)}
              </span>
            </div>
            {customerName && (
              <div className="flex justify-between">
                <span className="text-gray-600">Customer</span>
                <span className="text-ink font-semibold">{customerName}</span>
              </div>
            )}
            {customerPhone && (
              <div className="flex justify-between">
                <span className="text-gray-600">Phone</span>
                <span className="text-ink">{customerPhone}</span>
              </div>
            )}
          </div>

          <p className="text-sm text-gray-600">
            Mock payment mode is active (<code>VITE_USE_MOCK=true</code>). Choose an outcome to test the payment flow:
          </p>

          <div className="flex flex-col gap-2.5">
            <Button
              variant="enquire"
              disabled={processing}
              onClick={onSuccess}
              className="w-full"
            >
              {processing ? 'Verifying payment...' : 'Simulate Payment Success'}
            </Button>
            <Button
              variant="outline"
              disabled={processing}
              onClick={onCancel}
              className="w-full"
            >
              Cancel / Simulate Payment Failure
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
