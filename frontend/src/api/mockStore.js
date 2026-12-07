// Browser-only stand-in for the database, used while VITE_USE_MOCK=true.
// Every read and write is wrapped so that a blocked or full localStorage
// never crashes the page.

import { MOCK_PRODUCTS } from '../mock/products'

export const MOCK_KEYS = {
  products: 'spoket_mock_products',
  orders: 'spoket_mock_orders',
  enquiries: 'spoket_mock_enquiries',
  settings: 'spoket_mock_settings',
}

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    const parsed = JSON.parse(raw)
    return parsed === null || parsed === undefined ? fallback : parsed
  } catch {
    return fallback
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function getMockProducts() {
  const saved = readJSON(MOCK_KEYS.products, null)
  return Array.isArray(saved) ? saved : MOCK_PRODUCTS
}

export function saveMockProducts(list) {
  return writeJSON(MOCK_KEYS.products, list)
}
