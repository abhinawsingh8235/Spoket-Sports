import apiClient from './client'
import { getMockProducts, saveMockProducts } from './mockStore'
import { createAdminProduct, updateAdminProduct, deleteAdminProduct } from './adminProducts'

const useMock = () => import.meta.env.VITE_USE_MOCK === 'true'

function activePrice(product) {
  return product.discount_price !== null && product.discount_price !== undefined
    ? Number(product.discount_price)
    : Number(product.price)
}

export async function getProducts({ category = '', q = '', sort = '' } = {}) {
  if (useMock()) {
    let items = getMockProducts().filter((p) => p.is_active)

    if (category && category !== 'All') {
      items = items.filter(
        (p) => p.category.toLowerCase() === category.toLowerCase()
      )
    }

    if (q.trim()) {
      const term = q.trim().toLowerCase()
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.brand.toLowerCase().includes(term)
      )
    }

    if (sort === 'price_asc') {
      items = [...items].sort((a, b) => activePrice(a) - activePrice(b))
    } else if (sort === 'price_desc') {
      items = [...items].sort((a, b) => activePrice(b) - activePrice(a))
    } else if (sort === 'newest') {
      items = [...items].sort((a, b) => b.id - a.id)
    }

    return { items }
  }

  const params = {}
  if (category && category !== 'All') params.category = category
  if (q.trim()) params.q = q.trim()
  if (sort) params.sort = sort

  const { data } = await apiClient.get('/products', { params })
  return data
}

export async function getProductById(id) {
  if (useMock()) {
    const found = getMockProducts().find((p) => String(p.id) === String(id))
    if (!found) {
      throw new Error('Product not found')
    }
    return found
  }

  const { data } = await apiClient.get(`/products/${id}`)
  return data
}

// Admin: the full list, including products that are switched off.
export async function getAllProductsForAdmin() {
  if (useMock()) {
    return { items: getMockProducts() }
  }
  const { data } = await apiClient.get('/products', { params: { include: 'all' } })
  return data
}

export { createAdminProduct, updateAdminProduct, deleteAdminProduct }
