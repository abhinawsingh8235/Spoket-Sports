import apiClient from './client'
import { getMockProducts, saveMockProducts } from './mockStore'
import { compressImageToDataUrl } from '../utils/image'

const useMock = () => import.meta.env.VITE_USE_MOCK === 'true'

function normalizeFiles(imageInput) {
  if (!imageInput) return []
  return Array.isArray(imageInput) ? imageInput.filter(Boolean).slice(0, 5) : [imageInput]
}

function toFormData(values, imageInput) {
  const form = new FormData()
  form.append('name', values.name)
  form.append('brand', values.brand || '')
  form.append('category', values.category)
  form.append('price', String(values.price))
  form.append(
    'discount_price',
    values.discount_price === null || values.discount_price === undefined
      ? ''
      : String(values.discount_price)
  )
  form.append('stock', String(values.stock))
  form.append('description', values.description || '')
  form.append('specs', JSON.stringify(values.specs || {}))
  form.append('is_active', values.is_active ? 'true' : 'false')
  normalizeFiles(imageInput).forEach((file) => {
    form.append('images', file)
  })
  return form
}

function cleanValues(values) {
  return {
    name: values.name.trim(),
    brand: (values.brand || '').trim(),
    category: values.category,
    price: Number(values.price),
    discount_price:
      values.discount_price === '' || values.discount_price === null
        ? null
        : Number(values.discount_price),
    stock: Number(values.stock),
    description: (values.description || '').trim(),
    specs: values.specs || {},
    is_active: Boolean(values.is_active),
  }
}

export async function createAdminProduct(values, imageInput) {
  const files = normalizeFiles(imageInput)
  if (useMock()) {
    const list = getMockProducts()
    const nextId = list.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1
    const compressed = await Promise.all(files.map((f) => compressImageToDataUrl(f)))
    const product = {
      id: nextId,
      ...cleanValues(values),
      images: compressed.map((img) => ({
        url: img.dataUrl,
        width: img.width,
        height: img.height,
      })),
      created_at: new Date().toISOString(),
    }
    if (!saveMockProducts([...list, product])) {
      throw new Error('Could not save. Your browser storage may be full.')
    }
    return product
  }

  const { data } = await apiClient.post('/products', toFormData(values, files), {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function updateAdminProduct(id, values, imageInput) {
  const files = normalizeFiles(imageInput)
  if (useMock()) {
    const list = getMockProducts()
    const index = list.findIndex((p) => String(p.id) === String(id))
    if (index < 0) {
      throw new Error('Product not found')
    }
    const current = list[index]
    let images = current.images
    if (files.length > 0) {
      const compressed = await Promise.all(files.map((f) => compressImageToDataUrl(f)))
      images = compressed.map((img) => ({
        url: img.dataUrl,
        width: img.width,
        height: img.height,
      }))
    }
    const updated = { ...current, ...cleanValues(values), images }
    const next = [...list]
    next[index] = updated
    if (!saveMockProducts(next)) {
      throw new Error('Could not save. Your browser storage may be full.')
    }
    return updated
  }

  const { data } = await apiClient.put(
    `/products/${id}`,
    toFormData(values, files),
    { headers: { 'Content-Type': 'multipart/form-data' } }
  )
  return data
}

export async function deleteAdminProduct(id) {
  if (useMock()) {
    const list = getMockProducts()
    const next = list.filter((p) => String(p.id) !== String(id))
    saveMockProducts(next)
    return { ok: true }
  }

  const { data } = await apiClient.delete(`/products/${id}`)
  return data
}
