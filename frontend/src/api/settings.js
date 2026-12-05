import apiClient from './client'

const useMock = () => import.meta.env.VITE_USE_MOCK === 'true'

export const DEFAULT_SETTINGS = {
  shop_name: 'SPOKET SPORTS',
  phone: '79842 71855',
  email: 'spoketsports@gmail.com',
  address:
    'Shop no. TF-416, 4th floor, Lift no. 3, Green Signature Complex, Near Rebounce, Vesu, Surat 395007',
  gstin: '24CBXPB5344L1Z9',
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
    try {
      const saved = localStorage.getItem('spoket_mock_settings')
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_SETTINGS
  }

  const { data } = await apiClient.get('/settings')
  return data
}
