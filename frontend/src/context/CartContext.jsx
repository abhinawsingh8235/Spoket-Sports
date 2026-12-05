import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'spoket_cart'

const CartContext = createContext(null)

function readCartFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function getActivePrice(product) {
  return product.discount_price !== null && product.discount_price !== undefined
    ? Number(product.discount_price)
    : Number(product.price)
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCartFromStorage)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage errors
    }
  }, [items])

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        setItems(readCartFromStorage())
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const addItem = useCallback((product, qtyToAdd = 1) => {
    const maxAllowed = Math.max(0, Math.min(Number(product.stock) || 0, 10))
    if (maxAllowed <= 0) return

    const firstImage = product.images && product.images[0]
    const activePrice = getActivePrice(product)

    setItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.product_id === product.id)
      if (existingIndex >= 0) {
        const next = [...prev]
        const current = next[existingIndex]
        next[existingIndex] = {
          ...current,
          price: activePrice,
          qty: Math.min((Number(current.qty) || 1) + qtyToAdd, maxAllowed),
        }
        return next
      }

      return [
        ...prev,
        {
          product_id: product.id,
          name: product.name,
          brand: product.brand || '',
          image_url: firstImage ? firstImage.url : '',
          price: activePrice,
          qty: Math.min(qtyToAdd, maxAllowed),
        },
      ]
    })
  }, [])

  const updateQty = useCallback((productId, nextQty, stockLimit = 10) => {
    const maxAllowed = Math.max(1, Math.min(Number(stockLimit) || 10, 10))
    const clamped = Math.max(1, Math.min(Number(nextQty) || 1, maxAllowed))
    setItems((prev) =>
      prev.map((item) =>
        item.product_id === productId ? { ...item, qty: clamped } : item
      )
    )
  }, [])

  const removeItem = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.product_id !== productId))
  }, [])

  const syncPrices = useCallback((latestProducts) => {
    const byId = new Map(latestProducts.map((p) => [p.id, p]))
    const updatedIds = []

    setItems((prev) => {
      let changed = false
      const next = prev.map((item) => {
        const fresh = byId.get(item.product_id)
        if (!fresh) return item
        const freshPrice = getActivePrice(fresh)
        if (freshPrice !== Number(item.price)) {
          changed = true
          updatedIds.push(item.product_id)
          return { ...item, price: freshPrice }
        }
        return item
      })
      return changed ? next : prev
    })

    return updatedIds
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + (Number(item.qty) || 0), 0),
    [items]
  )

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0),
        0
      ),
    [items]
  )

  const value = useMemo(
    () => ({
      items,
      totalCount,
      subtotal,
      addItem,
      updateQty,
      removeItem,
      syncPrices,
      clearCart,
    }),
    [items, totalCount, subtotal, addItem, updateQty, removeItem, syncPrices, clearCart]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return ctx
}
