import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { adminLogout, getAdminToken } from '../../api/adminAuth'
import Button from '../../components/Button'
import ProductsTab from '../../components/admin/ProductsTab'
import OrdersTab from '../../components/admin/OrdersTab'
import EnquiriesTab from '../../components/admin/EnquiriesTab'
import SettingsTab from '../../components/admin/SettingsTab'

const TABS = [
  { key: 'products', label: 'Products', Component: ProductsTab },
  { key: 'orders', label: 'Orders', Component: OrdersTab },
  { key: 'enquiries', label: 'Enquiries', Component: EnquiriesTab },
  { key: 'settings', label: 'Settings', Component: SettingsTab },
]

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [active, setActive] = useState('products')

  useEffect(() => {
    if (!getAdminToken()) navigate('/admin/login', { replace: true })
  }, [navigate])

  if (!getAdminToken()) return null

  const current = TABS.find((t) => t.key === active) || TABS[0]
  const { Component } = current

  function handleLogout() {
    adminLogout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-ink">Owner dashboard</h1>
        <Button variant="outline" onClick={handleLogout}>
          <LogOut className="w-5 h-5" aria-hidden="true" />
          Log out
        </Button>
      </div>

      <div
        role="tablist"
        aria-label="Admin sections"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {TABS.map((tab) => {
          const selected = tab.key === active
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              id={`admin-tab-${tab.key}`}
              aria-selected={selected}
              aria-controls={`admin-panel-${tab.key}`}
              onClick={() => setActive(tab.key)}
              className={`min-h-[44px] shrink-0 px-4 rounded-xl font-semibold border-2 cursor-pointer ${
                selected
                  ? 'bg-primary border-primary text-white'
                  : 'bg-white border-gray-300 text-ink hover:border-primary'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <div
        role="tabpanel"
        id={`admin-panel-${current.key}`}
        aria-labelledby={`admin-tab-${current.key}`}
      >
        <Component />
      </div>
    </div>
  )
}
