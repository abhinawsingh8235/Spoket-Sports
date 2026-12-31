import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { getProducts } from '../../api/products'
import ProductCard from '../../components/ProductCard'
import Skeleton from '../../components/Skeleton'

const CATEGORIES = ['All', 'Paddles', 'Balls', 'Bags', 'Accessories']

export default function Shop() {
  const [searchParams] = useSearchParams()
  const [allProducts, setAllProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState(() => searchParams.get('q') || '')
  const [sort, setSort] = useState('newest')

  useEffect(() => {
    const paramQ = searchParams.get('q')
    if (paramQ !== null) {
      setQuery(paramQ)
    }
  }, [searchParams])

  useEffect(() => {
    let active = true
    getProducts()
      .then((data) => {
        if (active) {
          setAllProducts(data.items || [])
        }
      })
      .catch(() => {
        if (active) setError('Could not load products. Please try again.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filteredProducts = useMemo(() => {
    let items = allProducts.filter((p) => p.is_active !== false)

    if (category !== 'All') {
      items = items.filter(
        (p) => p.category && p.category.toLowerCase() === category.toLowerCase()
      )
    }

    if (query.trim()) {
      const term = query.trim().toLowerCase()
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          (p.brand && p.brand.toLowerCase().includes(term))
      )
    }

    const activePrice = (p) =>
      p.discount_price !== null && p.discount_price !== undefined
        ? Number(p.discount_price)
        : Number(p.price)

    if (sort === 'price_asc') {
      items = [...items].sort((a, b) => activePrice(a) - activePrice(b))
    } else if (sort === 'price_desc') {
      items = [...items].sort((a, b) => activePrice(b) - activePrice(a))
    } else if (sort === 'newest') {
      items = [...items].sort((a, b) => b.id - a.id)
    }

    return items
  }, [allProducts, category, query, sort])

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-[0.14em] uppercase text-ink">
          Shop Collection
        </h1>
        <p className="text-xs sm:text-sm text-muted tracking-[0.16em] uppercase">
          Pickleball paddles, balls &amp; court essentials
        </p>
      </div>

      <div className="bg-card p-4 sm:p-5 border border-border space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex-1">
            <label
              htmlFor="shop-search"
              className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
            >
              Search products
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="shop-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search paddles, brands..."
                className="w-full min-h-[44px] pl-10 pr-4 border border-border bg-white text-sm text-ink"
              />
            </div>
          </div>

          <div className="sm:w-56">
            <label
              htmlFor="shop-sort"
              className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
            >
              Sort by
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full min-h-[44px] px-3 border border-border bg-white text-sm text-ink"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price low to high</option>
              <option value="price_desc">Price high to low</option>
            </select>
          </div>
        </div>

        {/* Category chips */}
        <div
          role="group"
          aria-label="Product categories"
          className="flex flex-wrap gap-2"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[40px] px-5 text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer border ${
                  active
                    ? 'bg-ink text-white border-ink'
                    : 'bg-bg text-ink border-border hover:border-ink'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="aspect-[4/5] w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-card p-6 text-danger font-semibold border border-border">
          {error}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-card p-10 text-center border border-border space-y-2">
          <p className="text-lg font-semibold text-ink">No products found</p>
          <p className="text-sm text-muted">
            Try clearing your search or choosing another category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              eager={index < 4}
            />
          ))}
        </div>
      )}
    </div>
  )
}
