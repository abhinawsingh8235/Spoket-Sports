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
    <div className="max-w-[1120px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
            Owner Dashboard
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Manage products, orders, customer enquiries, and store settings.
          </p>
        </div>

        <Button variant="outline" onClick={handleLogout}>
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Log out</span>
        </Button>
      </div>

      {/* Hallmark-style Segmented Pill Tabs */}
      <div className="flex justify-center overflow-x-auto pb-1">
        <div
          role="tablist"
          aria-label="Admin sections"
          className="inline-flex items-center gap-1 bg-surface p-1 rounded-full border border-border"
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
                className={`h-9 shrink-0 px-5 rounded-full text-sm font-medium transition-all cursor-pointer ${
                  selected
                    ? 'bg-white text-ink shadow-xs'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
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
