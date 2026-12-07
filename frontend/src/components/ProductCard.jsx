import { getImageUrl } from '../utils/imageUrl'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Check } from 'lucide-react'
import { useCart } from '../context/CartContext'
import ImageWithFallback from './ImageWithFallback'
import Price from './Price'
import Button from './Button'

export default function ProductCard({ product, eager = false, onAddToCart }) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const firstImage = product.images && product.images[0]
  const outOfStock = (Number(product.stock) || 0) <= 0

  function handleAdd() {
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
    <article className="bg-card rounded-2xl border border-gray-100 shadow-xs overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-md">
      <Link
        to={`/product/${product.id}`}
        className="block group focus-visible:outline-offset-0"
      >
        <div className="aspect-square w-full bg-bg overflow-hidden">
          <ImageWithFallback
            src={getImageUrl(firstImage?.url)}
            srcSet={firstImage && firstImage.srcSet ? firstImage.srcSet : undefined}
            sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
            alt={`${product.brand} ${product.name}`}
            width={firstImage?.width || 400}
            height={firstImage?.height || 400}
            loading={eager ? 'eager' : 'lazy'}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
          />
        </div>

        <div className="p-3.5 pb-2 space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-dark">
            {product.brand}
          </p>
          <h3 className="font-semibold text-base text-ink leading-snug line-clamp-2">
            {product.name}
          </h3>
          <div className="pt-1">
            <Price
              price={product.price}
              discountPrice={product.discount_price}
            />
          </div>
        </div>
      </Link>

      <div className="p-3.5 pt-2">
        <Button
          variant="primary"
          disabled={outOfStock}
          onClick={handleAdd}
          className="w-full text-sm sm:text-base"
        >
          {outOfStock ? (
            'Out of stock'
          ) : added ? (
            <>
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span>Add to cart</span>
            </>
          )}
        </Button>
      </div>
    </article>
  )
}
