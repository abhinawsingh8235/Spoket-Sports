import { Link, NavLink } from 'react-router-dom'
import {
  Home,
  ShoppingBag,
  Info,
  Images,
  Video,
  CreditCard,
  MessageSquare,
  ShoppingCart,
  PackageSearch,
} from 'lucide-react'
import { useCart } from '../context/CartContext'
import logo from '../assets/SPOKET_LOGO.jpg'

const DESKTOP_NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/shop', label: 'Shop', icon: ShoppingBag },
  { to: '/about', label: 'About Us', icon: Info },
  { to: '/gallery', label: 'Gallery', icon: Images },
  { to: '/videos', label: 'YouTube Videos', icon: Video },
  { to: '/payment', label: 'Payment info', icon: CreditCard },
  { to: '/contact', label: 'Enquire Now', icon: MessageSquare },
]

export function TopBar({ cartCount }) {
  const { totalCount } = useCart()
  const count = typeof cartCount === 'number' ? cartCount : totalCount

  return (
    <header className="sticky top-0 z-40 bg-primary text-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 md:h-[72px] flex items-center justify-between gap-3">
        <Link
          to="/"
          className="flex items-center gap-2.5 min-h-[44px] rounded-lg px-1"
        >
          <img
            src={logo}
            alt="SPOKET logo"
            width={48}
            height={48}
            decoding="async"
            className="h-10 w-10 md:h-12 md:w-12 rounded-lg object-cover shrink-0"
          />
          <span className="font-semibold text-lg md:text-xl tracking-wide text-white leading-tight">
            SPOKET SPORTS
          </span>
        </Link>

        <div className="flex items-center gap-2 md:gap-3">
          <Link
            to="/track"
            className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm md:text-base transition-colors"
          >
            <PackageSearch className="w-5 h-5" aria-hidden="true" />
            <span>Track Order</span>
          </Link>

          <Link
            to="/cart"
            aria-label={`Cart with ${count} items`}
            className="relative inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-xl bg-white text-ink font-semibold hover:bg-accent transition-colors"
          >
            <ShoppingCart className="w-5 h-5" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-full bg-accent text-ink text-sm font-semibold">
              {count}
            </span>
          </Link>
        </div>
      </div>
    </header>
  )
}

export function DesktopSidebar() {
  return (
    <aside
      aria-label="Primary navigation"
      className="hidden md:flex md:flex-col md:w-64 shrink-0 gap-2.5"
    >
      <nav className="flex flex-col gap-2.5 sticky top-24">
        {DESKTOP_NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 min-h-[48px] px-4 py-3 rounded-xl font-semibold text-base transition-colors shadow-xs ${
                  isActive
                    ? 'bg-primary text-white ring-2 ring-accent'
                    : 'bg-primary/90 hover:bg-primary-dark text-white'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}
