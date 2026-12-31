import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Search,
  ShoppingBag,
  PackageSearch,
  Menu,
  X,
  Phone,
  MapPin,
} from 'lucide-react'
import { useCart } from '../context/CartContext'
import SpocketLogo from './SpocketLogo'

const NAV_ITEMS = [
  { to: '/', label: 'HOME', end: true },
  { to: '/shop', label: 'SHOP' },
  { to: '/about', label: 'ABOUT US' },
  { to: '/gallery', label: 'GALLERY' },
  { to: '/videos', label: 'YOUTUBE VIDEO' },
  { to: '/contact', label: 'ENQUIRY' },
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
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/shop')
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-border">
      {/* Top Utility Bar (like Dheu) */}
      <div className="hidden md:block border-b border-border/70 bg-bg text-xs text-muted">
        <div className="max-w-7xl mx-auto px-6 h-9 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <Link to="/about" className="hover:text-ink transition-colors">
              About Us
            </Link>
            <Link to="/contact" className="hover:text-ink transition-colors">
              Enquiry
            </Link>
            <Link to="/payment" className="hover:text-ink transition-colors">
              Payment Info
            </Link>
            <Link to="/track" className="hover:text-ink transition-colors">
              Track Order
            </Link>
          </div>
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-ink" aria-hidden="true" />
              Vesu, Surat
            </span>
            <a
              href="tel:+917984271855"
              className="inline-flex items-center gap-1.5 hover:text-ink transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-ink" aria-hidden="true" />
              +91 79842 71855
            </a>
          </div>
        </div>
      </div>

      {/* Centered Logo Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 md:h-24 grid grid-cols-3 items-center">
        {/* Left: Mobile Menu + Search */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-ink hover:bg-surface transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search products"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-ink hover:bg-surface transition-colors cursor-pointer"
          >
            <Search className="w-5 h-5 stroke-[1.75]" />
          </button>
        </div>

        {/* Center: Brand Logo */}
        <div className="flex justify-center">
          <Link to="/" aria-label="Spoket Sports Home" className="py-1">
            <SpocketLogo variant="dark" size="md" />
          </Link>
        </div>

        {/* Right: Track Order + Cart */}
        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <Link
            to="/track"
            aria-label="Track Order"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium tracking-wider uppercase text-ink hover:bg-surface transition-colors"
          >
            <PackageSearch className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span className="hidden lg:inline">Track</span>
          </Link>

          <Link
            to="/cart"
            aria-label={`Cart with ${count} items`}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full text-ink hover:bg-surface transition-colors"
          >
            <ShoppingBag className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-ink text-white text-[10px] font-semibold">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-border bg-bg px-4 py-3">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-xl mx-auto flex items-center gap-2"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pickleball paddles, Mizu, Raijin, Zard..."
              autoFocus
              className="flex-1 h-10 px-4 rounded-full border border-border bg-white text-sm text-ink"
            />
            <button
              type="submit"
              className="h-10 px-5 rounded-full bg-ink text-white text-xs font-semibold uppercase tracking-widest hover:bg-black transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Desktop Horizontal Nav Bar (Dheu style) */}
      <nav
        aria-label="Primary navigation"
        className="hidden md:block border-t border-border/60 bg-white"
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-center gap-7 lg:gap-10 h-12">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative py-2 text-[12px] lg:text-[13px] font-medium tracking-[0.18em] uppercase transition-colors ${
                  isActive
                    ? 'text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-ink'
                    : 'text-muted hover:text-ink'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <nav
          aria-label="Mobile drawer navigation"
          className="md:hidden border-t border-border bg-white px-4 py-3 space-y-1"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-lg text-xs font-semibold tracking-[0.16em] uppercase transition-colors ${
                  isActive ? 'bg-ink text-white' : 'text-ink hover:bg-surface'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <NavLink
            to="/payment"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2.5 rounded-lg text-xs font-semibold tracking-[0.16em] uppercase transition-colors ${
                isActive ? 'bg-ink text-white' : 'text-ink hover:bg-surface'
              }`
            }
          >
            PAYMENT INFO
          </NavLink>
        </nav>
      )}

      {/* Slim Announcement Strip (like Dheu's green certified strip, styled in obsidian black) */}
      <div className="bg-ink text-white text-center py-2 px-4 text-[11px] sm:text-xs tracking-[0.14em] uppercase font-medium">
        <span>PRO PERFORMANCE PICKLEBALL GEAR · VESU, SURAT · FREE SHIPPING ABOVE ₹1,999</span>
      </div>
    </header>
  )
}
