import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Banknote, ShieldCheck, MessageCircle, ArrowRight } from 'lucide-react'
import { getProducts } from '../../api/products'
import ProductCard from '../../components/ProductCard'
import Skeleton from '../../components/Skeleton'
import logo from '../../assets/SPOKET_LOGO.jpg'

const BENEFITS = [
  {
    title: 'Cash on delivery',
    desc: 'Pay easily at your doorstep on eligible orders.',
    icon: Banknote,
  },
  {
    title: 'Secure online payment',
    desc: 'UPI, cards, and net banking powered by Razorpay.',
    icon: ShieldCheck,
  },
  {
    title: 'Quick enquiry on WhatsApp',
    desc: 'Chat directly with our Surat store for sizing and bulk orders.',
    icon: MessageCircle,
    href: 'https://wa.me/917984271855',
  },
]

export default function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getProducts()
      .then((data) => {
        if (active) {
          setProducts((data.items || []).slice(0, 6))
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

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-primary text-white p-6 md:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <img
            src={logo}
            alt="SPOKET logo"
            width={88}
            height={88}
            decoding="async"
            className="h-20 w-20 md:h-22 md:w-22 rounded-2xl object-cover border-2 border-accent shrink-0"
          />
          <div className="space-y-3">
            <span className="inline-block rounded-full bg-accent text-ink text-xs font-semibold px-3 py-1">
              SPOKET SPORTS · SURAT
            </span>
            <h1 className="text-2xl md:text-3xl font-semibold leading-tight text-white">
              Quality sports gear from Surat
            </h1>
            <p className="text-white/95 text-base max-w-xl">
              Pickleball paddles and court essentials ready for fast delivery or store pickup in Vesu, Surat.
            </p>
            <div className="pt-1">
              <Link
                to="/shop"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-accent hover:bg-[#f5e94b] text-ink font-semibold text-base transition-colors"
              >
                <span>Shop now</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-ink">Featured</h2>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1 min-h-[44px] px-2 text-primary-dark font-semibold hover:underline"
          >
            <span>View all</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-72 w-full rounded-2xl" />
            ))}
          </div>
        ) : error ? (
          <div className="bg-card rounded-2xl p-6 text-danger font-semibold border border-gray-100">
            {error}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                eager={index < 3}
              />
            ))}
          </div>
        )}
      </section>

      {/* Why buy from SPOKET */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-ink">Why buy from SPOKET</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BENEFITS.map((item) => {
            const Icon = item.icon
            const content = (
              <div className="bg-card rounded-2xl p-5 border border-gray-100 shadow-xs flex items-start gap-3.5 h-full">
                <div className="p-2.5 rounded-xl bg-accent text-ink shrink-0">
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-semibold text-base text-ink">{item.title}</h3>
                  <p className="text-sm text-gray-700 mt-1">{item.desc}</p>
                </div>
              </div>
            )

            return item.href ? (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-2xl hover:shadow-md transition-shadow"
              >
                {content}
              </a>
            ) : (
              <div key={item.title}>{content}</div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
