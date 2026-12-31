import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { getProducts } from '../../api/products'
import ProductCard from '../../components/ProductCard'
import Skeleton from '../../components/Skeleton'
import SpocketLogo from '../../components/SpocketLogo'
import raijinPosterImg from '../../assets/products/raijin.jpg'
import techGen4Img from '../../assets/products/tech-gen4.jpg'
import materialCarbonImg from '../../assets/gallery/material-carbon.jpg'
import materialFibreglassImg from '../../assets/gallery/material-fibreglass.jpg'

const HERO_SLIDES = [
  {
    id: 'raijin',
    tag: 'Lightweight Balance',
    title: 'Because control wins the game.',
    description:
      'Wider-neck sweet spot paired with a Venom 13mm core for effortless hand speed at the kitchen line.',
    image: raijinPosterImg,
    label: 'TANSO RAIJIN · Wider Neck',
  },
  {
    id: 'carbon-tech',
    tag: 'Pro Carbon Series',
    title: 'FCT700 carbon spin, 16mm Blast core.',
    description:
      'Roughened FCT700 carbon surface, DuraEdge polyurethane guard, and Hexacore honeycomb for maximum spin and sweet spot.',
    image: materialCarbonImg,
    label: 'FCT700 CARBON · Material Breakdown',
  },
  {
    id: 'fibreglass-tech',
    tag: 'Power & Control',
    title: 'S-Fibreglass power with low vibrations.',
    description:
      'Engineered with S-Fibreglass face, DuraEdge perimeter guard, and uniform Hexacore polypropylene honeycomb.',
    image: materialFibreglassImg,
    label: 'S-FIBREGLASS · Material Breakdown',
  },
]

export default function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    let active = true
    getProducts()
      .then((data) => {
        if (active) setProducts(data.items || [])
      })
      .catch(() => {
        if (active) setError('Could not load featured products.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 6500)
    return () => clearInterval(timer)
  }, [])

  const slide = HERO_SLIDES[activeSlide]

  return (
    <div className="space-y-16 sm:space-y-24 pb-6">
      {/* Clean Editorial Hero */}
      <section className="max-w-[1480px] mx-auto px-4 sm:px-8 lg:px-12 pt-6 sm:pt-10">
        <div className="rounded-[20px] bg-surface border border-border p-8 sm:p-12 lg:p-16 xl:p-20 min-h-[520px] lg:min-h-[600px] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-5 animate-rise">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border border-border text-xs font-medium text-muted">
              <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
              <span>{slide.tag}</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-normal tracking-[-0.025em] leading-[1.04] text-ink">
              {slide.title}
            </h1>

            <p className="text-sm sm:text-base text-muted max-w-lg leading-relaxed">
              {slide.description}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-ink hover:bg-black text-white text-sm font-medium transition-colors"
              >
                <span>Shop Collection</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/gallery"
                className="inline-flex items-center h-11 px-6 rounded-full bg-white border border-border hover:border-ink text-ink text-sm font-medium transition-colors"
              >
                View Gallery
              </Link>
            </div>

            {/* Subtle Slide Dots */}
            <div className="pt-3 flex items-center gap-2">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Show ${s.label}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeSlide ? 'w-8 bg-ink' : 'w-3 bg-ink/20 hover:bg-ink/40'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right Framed Poster */}
          <div className="lg:col-span-6 animate-rise-delay">
            <div className="relative rounded-[16px] overflow-hidden bg-white border border-border shadow-[0_12px_32px_rgba(15,15,14,0.08)] aspect-square max-w-[520px] mx-auto">
              <img
                src={slide.image}
                alt={slide.label}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                <span className="px-3.5 py-1.5 rounded-full bg-ink/90 text-white text-xs font-medium backdrop-blur-xs">
                  {slide.label}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveSlide((p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                    }
                    aria-label="Previous slide"
                    className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-ink flex items-center justify-center shadow-xs cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSlide((p) => (p + 1) % HERO_SLIDES.length)}
                    aria-label="Next slide"
                    className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-ink flex items-center justify-center shadow-xs cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Signature Paddles Grid */}
      <section className="max-w-[1480px] mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-ink">
              Signature Paddles
            </h2>
            <p className="text-sm text-muted mt-1">
              Curated performance gear ready for delivery or store pickup in Surat.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 self-start sm:self-auto h-10 px-5 rounded-full border border-border bg-white hover:border-ink text-sm font-medium text-ink transition-colors"
          >
            <span>View all</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={n} className="aspect-[4/5] w-full rounded-[14px]" />
            ))}
          </div>
        ) : error ? (
          <div className="bg-white rounded-[14px] p-6 text-center text-danger font-medium border border-border">
            {error}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {products.slice(0, 8).map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                eager={index < 4}
              />
            ))}
          </div>
        )}
      </section>

      {/* Minimal Editorial Craft & Surat Store Band */}
      <section className="max-w-[1480px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="rounded-[18px] bg-sand/60 border border-border p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-[14px] overflow-hidden border border-border bg-white aspect-square max-w-sm mx-auto">
              <img
                src={techGen4Img}
                alt="4th Generation Paddle Technology"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <SpocketLogo variant="dark" size="sm" className="items-start" />
            <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-ink">
              Engineered in detail, tested on court in Vesu, Surat.
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed max-w-xl">
              Visit our flagship store at Green Signature Complex, Vesu to feel the grip, balance, and 13mm/16mm honeycomb cores in person—or order online with Cash on Delivery and Razorpay.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center h-10 px-5 rounded-full bg-ink hover:bg-black text-white text-sm font-medium transition-colors"
              >
                Enquire Now
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center h-10 px-5 rounded-full bg-white border border-border hover:border-ink text-ink text-sm font-medium transition-colors"
              >
                About Spoket Sports
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
