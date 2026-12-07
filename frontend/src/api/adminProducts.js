import apiClient from './client'
import { getMockProducts, saveMockProducts } from './mockStore'
import { compressImageToDataUrl } from '../utils/image'

const useMock = () => import.meta.env.VITE_USE_MOCK === 'true'

function toFormData(values, imageFile) {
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
  if (imageFile) {
    form.append('images', imageFile)
  }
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

export async function createAdminProduct(values, imageFile) {
  if (useMock()) {
    const list = getMockProducts()
    const nextId = list.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1
    const image = await compressImageToDataUrl(imageFile)
    const product = {
      id: nextId,
      ...cleanValues(values),
      images: [{ url: image.dataUrl, width: image.width, height: image.height }],
      created_at: new Date().toISOString(),
    }
    if (!saveMockProducts([...list, product])) {
      throw new Error('Could not save. Your browser storage may be full.')
    }
    return product
  }

  const { data } = await apiClient.post('/products', toFormData(values, imageFile), {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function updateAdminProduct(id, values, imageFile) {
  if (useMock()) {
    const list = getMockProducts()
    const index = list.findIndex((p) => String(p.id) === String(id))
    if (index < 0) {
      throw new Error('Product not found')
    }
    const current = list[index]
    let images = current.images
    if (imageFile) {
      const image = await compressImageToDataUrl(imageFile)
      images = [{ url: image.dataUrl, width: image.width, height: image.height }]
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
    toFormData(values, imageFile),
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
