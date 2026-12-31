import { getImageUrl } from '../utils/imageUrl'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Check } from 'lucide-react'
import { useCart } from '../context/CartContext'
import ImageWithFallback from './ImageWithFallback'
import { formatRupees } from './Price'

export default function ProductCard({ product, eager = false, onAddToCart }) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const firstImage = product.images && product.images[0]
  const outOfStock = (Number(product.stock) || 0) <= 0

  const basePrice = Number(product.price) || 0
  const hasDiscount =
    product.discount_price !== null &&
    product.discount_price !== undefined &&
    Number(product.discount_price) < basePrice
  const finalPrice = hasDiscount ? Number(product.discount_price) : basePrice
  const percentOff =
    hasDiscount && basePrice > 0
      ? Math.round(((basePrice - finalPrice) / basePrice) * 100)
      : 0

  function handleAdd(e) {
    e.preventDefault()
    e.stopPropagation()
    if (outOfStock) return
    if (onAddToCart) {
      onAddToCart(product)
    } else {
      addItem(product, 1)
    }
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <article className="group flex flex-col rounded-[14px] bg-white border border-border overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(15,15,14,0.08)]">
      <div className="relative aspect-[4/5] w-full bg-surface overflow-hidden">
        <Link
          to={`/product/${product.id}`}
          className="block w-full h-full focus-visible:outline-offset-0"
        >
          <ImageWithFallback
            src={getImageUrl(firstImage?.url)}
            srcSet={firstImage && firstImage.srcSet ? firstImage.srcSet : undefined}
            sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
            alt={`${product.brand} ${product.name}`}
            width={firstImage?.width || 400}
            height={firstImage?.height || 500}
            loading={eager ? 'eager' : 'lazy'}
            className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
          />
        </Link>

        {percentOff > 0 && (
          <span className="absolute top-3 left-3 rounded-full bg-white/95 border border-border text-ink text-[11px] font-medium px-2.5 py-0.5 pointer-events-none">
            -{percentOff}%
          </span>
        )}

        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAdd}
          aria-label={outOfStock ? 'Out of stock' : `Add ${product.name} to cart`}
          className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium shadow-sm transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
            added
              ? 'bg-success text-white'
              : 'bg-white/95 hover:bg-ink text-ink hover:text-white border border-border'
          }`}
        >
          {outOfStock ? (
            <span>Sold out</span>
          ) : added ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add</span>
            </>
          )}
        </button>
      </div>

      <Link
        to={`/product/${product.id}`}
        className="p-4 space-y-1 flex-1 flex flex-col justify-between"
      >
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
            {product.brand}
          </p>
          <h3 className="font-medium text-sm sm:text-base text-ink leading-snug line-clamp-1 mt-0.5">
            {product.name}
          </h3>
        </div>
        <div className="pt-1 flex items-baseline gap-2 text-sm">
          <span className="font-semibold text-ink">
            {formatRupees(finalPrice)}
          </span>
          {hasDiscount && (
            <span className="line-through text-xs text-muted">
              {formatRupees(basePrice)}
            </span>
          )}
        </div>
      </Link>
    </article>
  )
}
