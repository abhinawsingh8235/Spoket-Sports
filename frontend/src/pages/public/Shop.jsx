import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { getProducts } from '../../api/products'
import ProductCard from '../../components/ProductCard'
import Skeleton from '../../components/Skeleton'

const CATEGORIES = ['All', 'Paddles', 'Balls', 'Bags', 'Accessories']

export default function Shop() {
  const [allProducts, setAllProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('newest')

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
    <div className="space-y-6">
      <div className="bg-card rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex-1">
            <label
              htmlFor="shop-search"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              Search products
            </label>
            <div className="relative">
              <Search
                className="w-5 h-5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="shop-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search paddles, brands..."
                className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-gray-300 bg-white text-base text-ink"
              />
            </div>
          </div>

          <div className="sm:w-56">
            <label
              htmlFor="shop-sort"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              Sort by
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-gray-300 bg-white text-base text-ink"
            >
              <option value="price_asc">Price low to high</option>
              <option value="price_desc">Price high to low</option>
              <option value="newest">Newest</option>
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
                className={`min-h-[44px] px-4 rounded-xl font-semibold text-sm sm:text-base transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-white'
                    : 'bg-bg text-ink hover:bg-accent'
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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="h-72 w-full rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-card rounded-2xl p-6 text-danger font-semibold border border-gray-100">
          {error}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-card rounded-2xl p-8 text-center border border-gray-100 space-y-2">
          <p className="text-lg font-semibold text-ink">No products found</p>
          <p className="text-gray-600">
            Try clearing your search or choosing another category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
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
