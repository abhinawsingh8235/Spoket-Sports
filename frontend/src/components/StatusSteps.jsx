import { Check } from 'lucide-react'

const STEPS = [
  { key: 'placed', label: 'Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
]

export default function StatusSteps({ currentStatus = 'placed' }) {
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
