import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Banknote,
  ShieldCheck,
  MessageCircle,
  ArrowRight,
  Star,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { getProducts } from '../../api/products'
import ProductCard from '../../components/ProductCard'
import Skeleton from '../../components/Skeleton'
import SpocketLogo from '../../components/SpocketLogo'
import mizuPosterImg from '../../assets/products/mizu.jpg'
import mizuProPosterImg from '../../assets/products/mizu-pro.jpg'
import raijinPosterImg from '../../assets/products/raijin.jpg'
import zardPosterImg from '../../assets/products/zard.jpg'
import techGen4Img from '../../assets/products/tech-gen4.jpg'

const HERO_SLIDES = [
  {
    id: 'mizu',
    eyebrow: 'NEW SEASON · 2026 COLLECTION',
    title: 'SPOKET MIZU',
    subtitle: 'POWER PADDLE · 13MM HONEYCOMB CORE',
    description:
      'Engineered for control, built for explosive power. Lightweight 220g fibreglass face designed for players who demand confidence on every shot.',
    specs: ['Fibreglass + PP Core', '220g Lightweight', '13mm Core · 417mm'],
    image: mizuPosterImg,
    ctaLink: '/shop',
    ctaLabel: 'SHOP PADDLES',
    theme: 'dark',
  },
  {
    id: 'zard',
    eyebrow: 'FCT700 CARBON · 16MM CORE',
    title: 'TANSO ZARD',
    subtitle: 'HIGH GRIT · DURAEDGE PERIMETER GUARD',
    description:
      '4th generation thermoformed molecular foam and FCT700 roughened carbon surface for maximum spin, larger sweet spot, and superior dwell time.',
    specs: ['FCT700 Carbon', '16mm Blast Core', 'USA Pickleball Approved'],
    image: zardPosterImg,
    ctaLink: '/shop',
    ctaLabel: 'EXPLORE ZARD',
    theme: 'light',
  },
  {
    id: 'raijin',
    eyebrow: 'PRO COURT SERIES · SURAT',
    title: 'TANSO RAIJIN',
    subtitle: 'WIDER NECK · DURAEDGE GUARD',
    description:
      'Balanced power and effortless manoeuvrability with a Venom 13mm core and reinforced DuraEdge perimeter guard — because control wins the game.',
    specs: ['Venom 13mm Core', 'DuraEdge Guard', 'Wider Neck Sweetspot'],
    image: raijinPosterImg,
    ctaLink: '/shop',
    ctaLabel: 'EXPLORE RAIJIN',
    theme: 'dark',
  },
]

const BENEFITS = [
  {
    title: 'Cash on Delivery',
    desc: 'Pay easily at your doorstep on eligible orders across India.',
    icon: Banknote,
  },
  {
    title: 'Secure Online Payment',
    desc: 'UPI, cards, and net banking powered by Razorpay.',
    icon: ShieldCheck,
  },
  {
    title: 'WhatsApp Court Concierge',
    desc: 'Chat directly with our Vesu, Surat store for paddle advice & bulk orders.',
    icon: MessageCircle,
    href: 'https://wa.me/917984271855',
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
        if (active) {
          setProducts(data.items || [])
        }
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
  const isDark = slide.theme === 'dark'

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Full-Width Hero Poster Banner (Dheu-inspired) */}
      <section
        aria-label="Featured paddle showcase"
        className={`relative overflow-hidden transition-colors duration-500 ${
          isDark ? 'bg-[#0E0E0E] text-white' : 'bg-[#F2EFE9] text-ink'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Editorial Poster Copy + Spocket Logo */}
          <div className="lg:col-span-6 space-y-5 z-10 text-center lg:text-left">
            <div className="flex justify-center lg:justify-start">
              <SpocketLogo
                variant={isDark ? 'light' : 'dark'}
                size="sm"
                className="items-center lg:items-start"
              />
            </div>

            <p
              className={`text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase ${
                isDark ? 'text-accent' : 'text-muted'
              }`}
            >
              {slide.eyebrow}
            </p>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.05]">
              {slide.title}
            </h1>

            <p
              className={`text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase ${
                isDark ? 'text-white/80' : 'text-ink/80'
              }`}
            >
              {slide.subtitle}
            </p>

            <p
              className={`text-sm sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed ${
                isDark ? 'text-white/75' : 'text-muted'
              }`}
            >
              {slide.description}
            </p>

            {/* Spec Pills */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
              {slide.specs.map((spec) => (
                <span
                  key={spec}
                  className={`px-3 py-1 text-xs font-medium tracking-wider uppercase border ${
                    isDark
                      ? 'border-white/20 text-white/90 bg-white/5'
                      : 'border-ink/20 text-ink bg-white/70'
                  }`}
                >
                  {spec}
                </span>
              ))}
            </div>

            <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <Link
                to={slide.ctaLink}
                className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-8 py-3 text-xs font-semibold tracking-[0.2em] uppercase transition-colors ${
                  isDark
                    ? 'bg-white text-ink hover:bg-accent hover:text-white'
                    : 'bg-ink text-white hover:bg-black'
                }`}
              >
                <span>{slide.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/contact"
                className={`inline-flex items-center justify-center min-h-[46px] px-7 py-3 text-xs font-semibold tracking-[0.2em] uppercase border transition-colors ${
                  isDark
                    ? 'border-white/35 text-white hover:bg-white/10'
                    : 'border-ink/35 text-ink hover:bg-ink/5'
                }`}
              >
                Enquire Now
              </Link>
            </div>
          </div>

          {/* Right High-Impact Paddle Poster Visual */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div className="relative w-full max-w-md lg:max-w-lg aspect-square overflow-hidden shadow-2xl border border-white/10 bg-white">
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute bottom-4 right-4 bg-ink/85 backdrop-blur-xs text-white px-3.5 py-2 text-[11px] tracking-[0.18em] uppercase font-semibold">
                SPOKET · SURAT
              </div>
            </div>
          </div>
        </div>

        {/* Slide Controls */}
        <button
          type="button"
          onClick={() =>
            setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
          }
          aria-label="Previous banner"
          className={`hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full absolute left-4 top-1/2 -translate-y-1/2 transition-colors cursor-pointer ${
            isDark
              ? 'bg-white/10 hover:bg-white/25 text-white'
              : 'bg-ink/10 hover:bg-ink/20 text-ink'
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
          aria-label="Next banner"
          className={`hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full absolute right-4 top-1/2 -translate-y-1/2 transition-colors cursor-pointer ${
            isDark
              ? 'bg-white/10 hover:bg-white/25 text-white'
              : 'bg-ink/10 hover:bg-ink/20 text-ink'
          }`}
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom Indicator Bars (Dheu style) */}
        <div className="flex items-center justify-center gap-2 pb-5">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Show ${s.title}`}
              className={`h-1 transition-all cursor-pointer ${
                idx === activeSlide
                  ? `w-10 ${isDark ? 'bg-white' : 'bg-ink'}`
                  : `w-5 ${isDark ? 'bg-white/30' : 'bg-ink/25'}`
              }`}
            />
          ))}
        </div>
      </section>

      {/* Dheu-style Store Strip: Gallery + Google Reviews + Surat Outlet */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-border bg-white shadow-xs overflow-hidden">
          {/* 3 Mini Showcase Photos */}
          <div className="lg:col-span-5 grid grid-cols-3 gap-0.5 bg-border">
            <img
              src={mizuProPosterImg}
              alt="Mizu Pro action on court"
              className="w-full h-36 sm:h-44 object-cover"
            />
            <img
              src={zardPosterImg}
              alt="Tanso Zard 16mm Carbon Paddle"
              className="w-full h-36 sm:h-44 object-cover"
            />
            <img
              src={techGen4Img}
              alt="4th Generation Paddle Technology"
              className="w-full h-36 sm:h-44 object-cover"
            />
          </div>

          {/* Ratings Block */}
          <div className="lg:col-span-3 flex flex-col items-center justify-center p-6 border-t lg:border-t-0 lg:border-l border-border text-center bg-bg/60">
            <div className="flex items-center gap-1 text-accent mb-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className="w-4 h-4 fill-current" aria-hidden="true" />
              ))}
            </div>
            <p className="font-serif text-3xl font-bold text-ink">4.9 / 5</p>
            <p className="text-xs uppercase tracking-[0.18em] text-muted mt-1">
              Trusted by Players
            </p>
          </div>

          {/* Store Address Block */}
          <div className="lg:col-span-4 flex flex-col justify-center p-6 border-t lg:border-t-0 lg:border-l border-border space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              Surat Flagship Outlet
            </p>
            <p className="font-semibold text-base text-ink">Spoket Sports Store</p>
            <p className="text-xs sm:text-sm text-muted leading-relaxed">
              TF-416, 4th Floor, Lift No. 3, Green Signature Complex, Near Rebounce, Vesu, Surat 395007
            </p>
          </div>
        </div>
      </section>

      {/* Section 1: Signature Paddles (Dheu-style Centered Title + Product Grid + VIEW ALL) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-semibold tracking-[0.12em] uppercase text-ink">
            Signature Paddle Collection
          </h2>
          <p className="text-xs sm:text-sm text-muted tracking-[0.16em] uppercase">
            Precision engineered for control &amp; power
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={n} className="aspect-[4/5] w-full" />
            ))}
          </div>
        ) : error ? (
          <div className="bg-card p-6 text-center text-danger font-medium border border-border">
            {error}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.slice(0, 8).map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                eager={index < 4}
                badge={index === 0 ? 'BESTSELLER' : undefined}
              />
            ))}
          </div>
        )}

        <div className="flex justify-center pt-2">
          <Link
            to="/shop"
            className="inline-flex items-center justify-center min-h-[46px] px-10 py-3 bg-ink hover:bg-black text-white text-xs font-semibold tracking-[0.22em] uppercase transition-colors"
          >
            View All
          </Link>
        </div>
      </section>

      {/* Section 2: Pro Performance Strip (like Dheu's SILK MARKED - SIGN OF PURITY) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-[0.12em] uppercase text-ink">
            Tanso Series — Built For The Court
          </h2>
          <p className="text-xs sm:text-sm text-muted tracking-[0.16em] uppercase">
            New arrivals &amp; tournament-ready gear
          </p>
        </div>

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {products.slice(0, 3).map((product, index) => (
              <ProductCard
                key={`tanso-${product.id}`}
                product={product}
                badge="NEW ARRIVAL"
                eager={index < 3}
              />
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Why Buy From Spocket */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {BENEFITS.map((item) => {
            const Icon = item.icon
            const card = (
              <div className="bg-white border border-border p-6 flex items-start gap-4 h-full hover:border-ink/40 transition-colors">
                <div className="p-3 bg-surface text-ink shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-ink">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            )

            return item.href ? (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                {card}
              </a>
            ) : (
              <div key={item.title}>{card}</div>
            )
          })}
        </div>
      </section>

      {/* Floating WhatsApp Quick Button (like Dheu) */}
      <a
        href="https://wa.me/917984271855"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Spoket Sports on WhatsApp"
        className="hidden md:inline-flex fixed bottom-6 right-6 z-30 items-center justify-center w-13 h-13 rounded-full bg-ink text-white shadow-xl hover:bg-accent transition-colors"
      >
        <MessageCircle className="w-6 h-6" aria-hidden="true" />
      </a>
    </div>
  )
}
