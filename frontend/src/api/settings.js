import apiClient from './client'
import { readJSON, writeJSON, MOCK_KEYS } from './mockStore'

const useMock = () => import.meta.env.VITE_USE_MOCK === 'true'

export const DEFAULT_SETTINGS = {
  shop_name: 'SPOKET SPORTS',
  phone: '79XXX XX855',
  email: 'spoket***@example.com',
  address:
    'Unit XX, Sample Sports Complex, Vesu, Surat 395XXX',
  gstin: '24CBXPBXXXXL1Z9',
  delivery_charge: 60,
  free_delivery_above: 1000,
  cod_limit: 5000,
}

export function calculateOrderTotals(subtotal, settings = DEFAULT_SETTINGS) {
  const safeSubtotal = Number(subtotal) || 0
  const freeAbove = Number(settings.free_delivery_above) || 0
  const baseDelivery = Number(settings.delivery_charge) || 0
  const isFreeDelivery = freeAbove > 0 && safeSubtotal >= freeAbove
  const deliveryCharge = safeSubtotal === 0 || isFreeDelivery ? 0 : baseDelivery
  const total = safeSubtotal + deliveryCharge

  return {
    subtotal: safeSubtotal,
    deliveryCharge,
    isFreeDelivery,
    freeAbove,
    total,
  }
}

export async function getSettings() {
  if (useMock()) {
    const saved = readJSON(MOCK_KEYS.settings, null)
    return saved ? { ...DEFAULT_SETTINGS, ...saved } : DEFAULT_SETTINGS
  }

  const { data } = await apiClient.get('/settings')
  return data
}

export async function saveSettings(values) {
  if (useMock()) {
    const merged = { ...DEFAULT_SETTINGS, ...values }
    if (!writeJSON(MOCK_KEYS.settings, merged)) {
      throw new Error('Could not save. Your browser storage may be full.')
    }
    return merged
  }

  const { data } = await apiClient.put('/settings', values)
  return data
}
