import { getImageUrl } from '../utils/imageUrl'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Check } from 'lucide-react'
import { useCart } from '../context/CartContext'
import ImageWithFallback from './ImageWithFallback'
import { formatRupees } from './Price'

export default function ProductCard({ product, eager = false, onAddToCart, badge }) {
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
    <article className="group flex flex-col bg-card border border-border/70 transition-all duration-300 hover:shadow-lg hover:border-ink/25">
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
            className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-500"
          />
        </Link>

        {/* Top-left Dheu-style tag */}
        {(badge || percentOff > 0) && (
          <span className="absolute top-3 left-3 bg-ink text-white text-[10px] font-semibold tracking-[0.14em] uppercase px-2.5 py-1 pointer-events-none">
            {badge || `${percentOff}% OFF`}
          </span>
        )}

        {/* Bottom-left Dheu-style floating pill Add-to-Cart button */}
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAdd}
          aria-label={outOfStock ? 'Out of stock' : `Add ${product.name} to cart`}
          className={`absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold tracking-wide shadow-md transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
            added
              ? 'bg-success text-white'
              : 'bg-white/95 hover:bg-ink text-ink hover:text-white border border-ink/15'
          }`}
        >
          {outOfStock ? (
            <span>Sold Out</span>
          ) : added ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Added</span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-ink text-white">
                <ShoppingCart className="w-3 h-3" aria-hidden="true" />
              </span>
              <span>Add</span>
            </>
          )}
        </button>
      </div>

      <Link
        to={`/product/${product.id}`}
        className="px-3 py-4 text-center space-y-1 flex-1 flex flex-col justify-center"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">
          {product.brand}
        </p>
        <h3 className="font-medium text-sm sm:text-base text-ink leading-snug line-clamp-1">
          {product.name}
        </h3>
        <div className="pt-0.5 flex items-center justify-center gap-2 text-sm">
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
