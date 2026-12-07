import { getImageUrl } from '../../utils/imageUrl'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  ShoppingCart,
  Share2,
  ArrowLeft,
  Check,
} from 'lucide-react'
import { getProductById } from '../../api/products'
import { useCart } from '../../context/CartContext'
import ImageWithFallback from '../../components/ImageWithFallback'
import Price from '../../components/Price'
import Button from '../../components/Button'
import Skeleton from '../../components/Skeleton'

const SPEC_LABELS = [
  ['weight', 'Weight'],
  ['length', 'Length'],
  ['width', 'Width'],
  ['core_thickness', 'Core thickness'],
  ['grip_length', 'Grip length'],
  ['shape', 'Shape'],
  ['surface', 'Surface'],
  ['play_level', 'Play level'],
  ['materials', 'Materials'],
  ['type', 'Type'],
  ['colour', 'Colour'],
]

export default function ProductDetail() {
  const { id } = useParams()
  const { addItem } = useCart()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeSlide, setActiveSlide] = useState(0)
  const [readyExtraImages, setReadyExtraImages] = useState(false)
  const [qty, setQty] = useState(1)
  const [addedToCart, setAddedToCart] = useState(false)
  const touchStartX = useRef(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setActiveSlide(0)
    setQty(1)
    setAddedToCart(false)
    setReadyExtraImages(false)

    getProductById(id)
      .then((data) => {
        if (active) {
          setProduct(data)
          requestAnimationFrame(() => {
            if (active) setReadyExtraImages(true)
          })
        }
      })
      .catch(() => {
        if (active) setError('Product not found.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="bg-card rounded-2xl p-6 border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Skeleton className="aspect-square w-full rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <section className="bg-card rounded-2xl p-8 border border-gray-100 text-center space-y-4">
        <h1 className="text-2xl font-semibold text-ink">Product not found</h1>
        <p className="text-gray-600">
          This item may have been removed or is no longer available.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Shop</span>
        </Link>
      </section>
    )
  }

  const images =
    product.images && product.images.length > 0
      ? product.images
      : [{ url: '', width: 1000, height: 1000 }]
  const stock = Number(product.stock) || 0
  const maxQty = Math.min(stock, 10)
  const outOfStock = stock <= 0

  const specRows = SPEC_LABELS.filter(([key]) => {
    const val = product.specs?.[key]
    return val !== null && val !== undefined && String(val).trim() !== ''
  })

  function prevSlide() {
    setActiveSlide((prev) => (prev === 0 ? images.length - 1 : prev - 1))
  }

  function nextSlide() {
    setActiveSlide((prev) => (prev === images.length - 1 ? 0 : prev + 1))
  }

  function handleTouchStart(e) {
    touchStartX.current = e.touches[0].clientX
  }

  function handleTouchEnd(e) {
    if (touchStartX.current === null || images.length <= 1) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    if (delta > 40) prevSlide()
    else if (delta < -40) nextSlide()
    touchStartX.current = null
  }

  function handleAddToCart() {
    if (outOfStock) return
    addItem(product, qty)
    setAddedToCart(true)
  }

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `Check out ${product.brand ? `${product.brand} ` : ''}${product.name} at SPOKET SPORTS: ${window.location.href}`
  )}`

  return (
    <div className="space-y-6">
      <Link
        to="/shop"
        className="inline-flex items-center gap-1.5 min-h-[44px] text-primary-dark font-semibold hover:underline"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Shop</span>
      </Link>

      <section className="bg-card rounded-2xl p-4 sm:p-6 border border-gray-100 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Image Slider */}
        <div className="space-y-3">
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative aspect-square w-full bg-bg rounded-2xl overflow-hidden"
          >
            {images.map((img, idx) => {
              const shouldRender = idx === 0 || readyExtraImages
              if (idx !== activeSlide) return null
              return (
                <div key={idx} className="w-full h-full">
                  {shouldRender ? (
                    <ImageWithFallback
                      src={getImageUrl(img.url)}
                      srcSet={img.srcSet}
                      sizes="(max-width: 1023px) 100vw, 50vw"
                      alt={`${product.name} image ${idx + 1}`}
                      width={img.width || 1000}
                      height={img.height || 1000}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Skeleton className="w-full h-full" />
                  )}
                </div>
              )
            })}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous image"
                  className="hidden sm:flex items-center justify-center absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-ink shadow-md hover:bg-accent cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next image"
                  className="hidden sm:flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-ink shadow-md hover:bg-accent cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && readyExtraImages && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                    idx === activeSlide ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <ImageWithFallback
                    src={getImageUrl(img.url)}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    width={64}
                    height={64}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Actions */}
        <div className="space-y-4">
          <div className="space-y-1">
            {product.brand && (
              <p className="text-sm font-semibold uppercase tracking-wider text-primary-dark">
                {product.brand}
              </p>
            )}
            <h1 className="text-2xl sm:text-3xl font-semibold text-ink">
              {product.name}
            </h1>
          </div>

          <Price
            price={product.price}
            discountPrice={product.discount_price}
            size="lg"
          />

          <div>
            {outOfStock ? (
              <span className="inline-block rounded-lg bg-red-50 text-danger text-sm font-semibold px-3 py-1">
                Out of stock
              </span>
            ) : stock <= 3 ? (
              <span className="inline-block rounded-lg bg-accent text-ink text-sm font-semibold px-3 py-1">
                Only {stock} left
              </span>
            ) : (
              <span className="inline-block rounded-lg bg-green-50 text-success text-sm font-semibold px-3 py-1">
                In stock
              </span>
            )}
          </div>

          {product.description && (
            <p className="text-gray-700 text-base leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Quantity & Add to Cart */}
          {!outOfStock && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-ink">Quantity</span>
                <div className="inline-flex items-center border border-gray-300 rounded-xl bg-white">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={qty <= 1}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-11 h-11 flex items-center justify-center text-ink disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span
                    aria-live="polite"
                    className="w-10 text-center font-semibold text-base"
                  >
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={qty >= maxQty}
                    onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                    className="w-11 h-11 flex items-center justify-center text-ink disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  variant="primary"
                  onClick={handleAddToCart}
                  className="flex-1"
                >
                  <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                  <span>Add to cart</span>
                </Button>

                <a
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-success hover:bg-[#178249] text-white font-semibold text-base transition-colors"
                >
                  <Share2 className="w-5 h-5" aria-hidden="true" />
                  <span>Share on WhatsApp</span>
                </a>
              </div>

              {addedToCart && (
                <div
                  role="status"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-green-50 border border-success/30 px-4 py-3 text-success font-semibold"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-5 h-5" aria-hidden="true" />
                    Added to cart
                  </span>
                  <Link
                    to="/cart"
                    className="inline-flex items-center min-h-[44px] px-4 rounded-xl bg-success text-white font-semibold hover:bg-[#178249]"
                  >
                    Go to cart
                  </Link>
                </div>
              )}
            </div>
          )}

          {outOfStock && (
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-success hover:bg-[#178249] text-white font-semibold text-base transition-colors"
            >
              <Share2 className="w-5 h-5" aria-hidden="true" />
              <span>Share on WhatsApp</span>
            </a>
          )}
        </div>
      </section>

      {/* Specifications Table */}
      {specRows.length > 0 && (
        <section className="bg-card rounded-2xl p-4 sm:p-6 border border-gray-100 shadow-xs space-y-3">
          <h2 className="text-xl font-semibold text-ink">Specifications</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-base">
              <tbody>
                {specRows.map(([key, label]) => (
                  <tr key={key} className="border-b border-gray-100 last:border-b-0">
                    <th className="py-3 pr-4 font-semibold text-gray-700 w-44 sm:w-56">
                      {label}
                    </th>
                    <td className="py-3 text-ink">{product.specs[key]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
