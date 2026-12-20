import { Check, Clock, XCircle } from 'lucide-react'

const STEPS = [
  { key: 'placed', label: 'Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
]

// stage: 'progress' shows the normal steps.
// 'cancelled' and 'expired' show a clear message instead, never a half-finished progress bar.
export default function StatusSteps({ currentStatus = 'placed', stage = 'progress' }) {
  if (stage === 'cancelled') {
    return (
      <div role="status" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
        <XCircle className="w-6 h-6 text-red-700 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold text-red-800">This order was cancelled</p>
          <p className="mt-0.5 text-sm text-red-700">No further steps will happen on this order.</p>
        </div>
      </div>
    )
  }

  if (stage === 'expired') {
    return (
      <div role="status" className="flex items-start gap-3 rounded-xl border border-gray-300 bg-gray-50 p-4">
        <Clock className="w-6 h-6 text-gray-700 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold text-ink">This order expired</p>
          <p className="mt-0.5 text-sm text-gray-700">
            We did not receive payment in time, so this order was closed. Please place a new order if you still want these items.
          </p>
        </div>
      </div>
    )
  }

  const normalized = String(currentStatus).toLowerCase()
  const activeIndex = Math.max(
    0,
    STEPS.findIndex((s) => s.key === normalized)
  )

  return (
    <ol
      aria-label="Order status"
      className="grid grid-cols-4 gap-2 sm:gap-3 pt-2"
    >
      {STEPS.map((step, index) => {
        const isCompleted = index < activeIndex
        const isCurrent = index === activeIndex

        return (
          <li key={step.key} className="flex flex-col items-center text-center">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm border-2 transition-colors ${
                isCompleted
                  ? 'bg-success border-success text-white'
                  : isCurrent
                    ? 'bg-primary border-primary text-white ring-4 ring-accent/70'
                    : 'bg-white border-gray-300 text-gray-500'
              }`}
            >
              {isCompleted ? (
                <Check className="w-5 h-5" aria-hidden="true" />
              ) : (
                index + 1
              )}
            </div>
            <span
              className={`mt-2 text-xs sm:text-sm font-semibold ${
                isCurrent
                  ? 'text-primary-dark'
                  : isCompleted
                    ? 'text-success'
                    : 'text-gray-500'
              }`}
            >
              {step.label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}