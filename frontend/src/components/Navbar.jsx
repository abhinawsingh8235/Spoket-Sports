import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Search, ShoppingBag, PackageSearch, Menu, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import SpocketLogo from './SpocketLogo'

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About Us' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/videos', label: 'YouTube Video' },
  { to: '/contact', label: 'Enquiry' },
]

export function TopBar({ cartCount }) {
  const { totalCount } = useCart()
  const count = typeof cartCount === 'number' ? cartCount : totalCount
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()

  function handleSearchSubmit(e) {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    setSearchOpen(false)
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop')
  }

  return (
    <header className="sticky top-0 z-40 bg-bg/95 backdrop-blur-md border-b border-border">
      {/* Main Header Row */}
      <div className="max-w-[1480px] mx-auto px-4 sm:px-8 lg:px-12 h-18 sm:h-20 grid grid-cols-3 items-center">
        {/* Left: Mobile Toggle + Search */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full text-ink hover:bg-surface transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search products"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-ink hover:bg-surface transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px] stroke-[1.75]" />
          </button>
        </div>

        {/* Center: Brand Logo */}
        <div className="flex justify-center">
          <Link to="/" aria-label="Spoket Sports Home" className="py-1">
            <SpocketLogo variant="dark" size="sm" />
          </Link>
        </div>

        {/* Right: Track + Cart Pill */}
        <div className="flex items-center justify-end gap-2">
          <Link
            to="/track"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-medium text-muted hover:text-ink hover:bg-surface transition-colors"
          >
            <PackageSearch className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>Track</span>
          </Link>

          <Link
            to="/cart"
            aria-label={`Cart with ${count} items`}
            className="inline-flex items-center gap-2 h-9 px-3.5 rounded-full border border-border bg-white hover:border-ink text-xs font-medium text-ink transition-colors"
          >
            <ShoppingBag className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>{count}</span>
          </Link>
        </div>
      </div>

      {/* Expandable Search */}
      {searchOpen && (
        <div className="border-t border-border bg-surface/70 px-4 py-3">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-lg mx-auto flex items-center gap-2"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search paddles (Mizu, Zard, Raijin, Taka)..."
              autoFocus
              className="flex-1 h-10 px-4 rounded-full border border-border bg-white text-sm text-ink focus:border-ink focus:outline-none"
            />
            <button
              type="submit"
              className="h-10 px-5 rounded-full bg-ink text-white text-xs font-medium hover:bg-black transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Desktop Horizontal Nav Bar */}
      <nav
        aria-label="Primary navigation"
        className="hidden md:block border-t border-border/60 bg-bg"
      >
        <div className="max-w-[1480px] mx-auto px-8 lg:px-12 flex items-center justify-center gap-2 h-12">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-ink text-white'
                    : 'text-muted hover:text-ink hover:bg-surface'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile drawer navigation"
          className="md:hidden border-t border-border bg-bg px-4 py-3 space-y-1"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-full text-sm font-medium transition-colors ${
                  isActive ? 'bg-ink text-white' : 'text-ink hover:bg-surface'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
