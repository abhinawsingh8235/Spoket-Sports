import { NavLink } from 'react-router-dom'
import { Home, ShoppingBag, ShoppingCart, MessageSquare } from 'lucide-react'
import { useCart } from '../context/CartContext'

export default function BottomBar({ cartCount }) {
  const { totalCount } = useCart()
  const count = typeof cartCount === 'number' ? cartCount : totalCount

  const items = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/shop', label: 'Shop', icon: ShoppingBag },
    { to: '/cart', label: 'Cart', icon: ShoppingCart, badge: count },
    { to: '/contact', label: 'Enquiry', icon: MessageSquare },
  ]

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-border shadow-lg"
    >
      <div className="grid grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center min-h-[56px] py-1.5 text-[11px] font-semibold tracking-wider uppercase transition-colors ${
                  isActive
                    ? 'bg-ink text-white'
                    : 'text-ink hover:bg-surface'
                }`
              }
            >
              <div className="relative">
                <Icon className="w-5 h-5" aria-hidden="true" />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute -top-2 -right-3 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-white text-[10px] font-semibold">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="mt-1">{item.label}</span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
