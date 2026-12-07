import { getImageUrl } from '../../utils/imageUrl'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { getProducts } from '../../api/products'
import { getSettings, DEFAULT_SETTINGS, calculateOrderTotals } from '../../api/settings'
import ImageWithFallback from '../../components/ImageWithFallback'
import { formatRupees } from '../../components/Price'
import Skeleton from '../../components/Skeleton'

export default function Cart() {
  const { items, subtotal, updateQty, removeItem, syncPrices } = useCart()
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [stockById, setStockById] = useState({})
  const [updatedIds, setUpdatedIds] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const hasItemsOnMount = items.length > 0

    Promise.all([
      hasItemsOnMount ? getProducts() : Promise.resolve({ items: [] }),
      getSettings().catch(() => DEFAULT_SETTINGS),
    ])
      .then(([prodData, settingsData]) => {
        if (!active) return
        const latest = prodData.items || []
        const stockMap = {}
        latest.forEach((p) => {
          stockMap[p.id] = Number(p.stock) || 10
        })
        setStockById(stockMap)
        if (latest.length > 0) {
          const changed = syncPrices(latest)
          if (changed.length > 0) setUpdatedIds(changed)
        }
        if (settingsData) setSettings(settingsData)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
    // Fetch live prices and settings once when the cart page opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (loading && items.length > 0) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-44 w-full rounded-2xl" />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <section className="bg-card rounded-2xl p-8 border border-gray-100 shadow-xs text-center space-y-4">
        <ShoppingBag className="w-12 h-12 mx-auto text-primary-dark" aria-hidden="true" />
        <h1 className="text-2xl font-semibold text-ink">Your cart is empty</h1>
        <p className="text-gray-600">
          Explore our pickleball paddles and sports gear to add items.
        </p>
        <div>
          <Link
            to="/shop"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-colors"
          >
            <span>Browse Shop</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    )
  }

  const { deliveryCharge, isFreeDelivery, freeAbove, total } =
    calculateOrderTotals(subtotal, settings)

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-ink">Your Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => {
            const maxStock = stockById[item.product_id] ?? 10
            const maxAllowed = Math.min(maxStock, 10)
            const priceChanged = updatedIds.includes(item.product_id)

            return (
              <article
                key={item.product_id}
                className="bg-card rounded-2xl p-4 border border-gray-100 shadow-xs flex gap-4 items-start"
              >
                <Link
                  to={`/product/${item.product_id}`}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-bg overflow-hidden shrink-0"
                >
                  <ImageWithFallback
                    src={getImageUrl(item.image_url)}
                    alt={item.name}
                    width={96}
                    height={96}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {item.brand && (
                        <p className="text-xs font-semibold uppercase tracking-wider text-primary-dark">
                          {item.brand}
                        </p>
                      )}
                      <Link
                        to={`/product/${item.product_id}`}
                        className="font-semibold text-base sm:text-lg text-ink hover:underline"
                      >
                        {item.name}
                      </Link>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.product_id)}
                      aria-label={`Remove ${item.name} from cart`}
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-danger hover:bg-red-50 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">
                      {formatRupees(item.price)}
                    </span>
                    {priceChanged && (
                      <span className="inline-block rounded-md bg-accent text-ink text-xs font-semibold px-2 py-0.5">
                        Price updated
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="inline-flex items-center border border-gray-300 rounded-xl bg-white">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        disabled={item.qty <= 1}
                        onClick={() =>
                          updateQty(item.product_id, item.qty - 1, maxAllowed)
                        }
                        className="w-11 h-11 flex items-center justify-center text-ink disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <span className="w-10 text-center font-semibold text-base">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        disabled={item.qty >= maxAllowed}
                        onClick={() =>
                          updateQty(item.product_id, item.qty + 1, maxAllowed)
                        }
                        className="w-11 h-11 flex items-center justify-center text-ink disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <p className="font-semibold text-base text-ink">
                      {formatRupees(item.price * item.qty)}
                    </p>
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        {/* Summary Card */}
        <aside className="bg-card rounded-2xl p-5 border border-gray-100 shadow-xs space-y-4">
          <h2 className="text-xl font-semibold text-ink">Order Summary</h2>

          <div className="space-y-2.5 text-base">
            <div className="flex justify-between">
              <span className="text-gray-700">Subtotal</span>
              <span className="font-semibold text-ink">
                {formatRupees(subtotal)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-700">Delivery</span>
              {isFreeDelivery ? (
                <span className="font-semibold text-success">Free delivery</span>
              ) : (
                <span className="font-semibold text-ink">
                  {formatRupees(deliveryCharge)}
                </span>
              )}
            </div>

            {!isFreeDelivery && freeAbove > 0 && (
              <p className="text-sm text-gray-600">
                Add {formatRupees(freeAbove - subtotal)} more for free delivery.
              </p>
            )}

            <div className="border-t border-gray-200 pt-3 flex justify-between text-lg font-semibold text-ink">
              <span>Total</span>
              <span>{formatRupees(total)}</span>
            </div>
          </div>

          <Link
            to="/checkout"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-base transition-colors"
          >
            <span>Checkout</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </div>
  )
}
