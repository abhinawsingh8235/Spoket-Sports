// Pure price rules. The server runs these; the browser's numbers are never trusted.

export function activePrice(product) {
  return product.discount_price !== null && product.discount_price !== undefined
    ? Number(product.discount_price)
    : Number(product.price)
}

// Same rule as the frontend: free delivery at or above the threshold,
// no delivery charge on an empty order.
export function calculateTotals(subtotal, settings) {
  const freeAbove = Number(settings.free_delivery_above) || 0
  const baseDelivery = Number(settings.delivery_charge) || 0
  const isFreeDelivery = subtotal > 0 && freeAbove > 0 && subtotal >= freeAbove
  const deliveryCharge = subtotal === 0 || isFreeDelivery ? 0 : baseDelivery
  return {
    subtotal,
    deliveryCharge,
    isFreeDelivery,
    total: subtotal + deliveryCharge,
  }
}

// Cash on delivery is allowed only up to the owner's limit.
export function isCodAllowed(total, settings) {
  const limit = Number(settings.cod_limit) || 0
  return limit > 0 && total <= limit
}
