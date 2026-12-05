const inrFormatter = new Intl.NumberFormat('en-IN')

export function formatRupees(amount) {
  const num = Number(amount)
  if (!Number.isFinite(num)) return '₹0'
  return `₹${inrFormatter.format(Math.round(num))}`
}

export default function Price({ price, discountPrice, size = 'md' }) {
  const basePrice = Number(price) || 0
  const hasDiscount =
    discountPrice !== null &&
    discountPrice !== undefined &&
    Number(discountPrice) < basePrice

  const finalPrice = hasDiscount ? Number(discountPrice) : basePrice
  const percentOff =
    hasDiscount && basePrice > 0
      ? Math.round(((basePrice - finalPrice) / basePrice) * 100)
      : 0

  const mainSize = size === 'lg' ? 'text-2xl' : 'text-lg'
  const oldSize = size === 'lg' ? 'text-base' : 'text-sm'

  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span
        className={`font-semibold ${mainSize} ${
          hasDiscount ? 'text-success' : 'text-ink'
        }`}
      >
        {formatRupees(finalPrice)}
      </span>

      {hasDiscount && (
        <>
          <span className={`line-through text-gray-500 ${oldSize}`}>
            {formatRupees(basePrice)}
          </span>
          {percentOff > 0 && (
            <span className="inline-block rounded-md bg-accent text-ink text-xs font-semibold px-2 py-0.5">
              -{percentOff}%
            </span>
          )}
        </>
      )}
    </div>
  )
}
