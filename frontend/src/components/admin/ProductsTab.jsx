import { getImageUrl } from '../../utils/imageUrl'
import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import {
  getAllProductsForAdmin,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
} from '../../api/products'
import { validateImageFile, optimizeImageForUpload } from '../../utils/image'
import Button from '../Button'
import ImageWithFallback from '../ImageWithFallback'
import Price from '../Price'
import Skeleton from '../Skeleton'

const CATEGORIES = ['Paddles', 'Balls', 'Bags', 'Accessories']

const inputClass =
  'w-full min-h-[44px] rounded-xl border-2 border-gray-300 bg-white px-3 py-2 text-base focus:border-primary focus:outline-none'

function specsToText(specs = {}) {
  return Object.entries(specs)
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n')
}

function textToSpecs(text) {
  const specs = {}
  text.split('\n').forEach((line) => {
    const idx = line.indexOf(':')
    if (idx < 0) return
    const key = line.slice(0, idx).trim().toLowerCase().replace(/\s+/g, '_')
    const value = line.slice(idx + 1).trim()
    if (key && value) specs[key] = value
  })
  return specs
}

function emptyForm() {
  return {
    name: '',
    brand: 'TANSO',
    category: 'Paddles',
    price: '',
    discount_price: '',
    stock: '',
    description: '',
    specs: '',
    is_active: true,
  }
}

function validateProductForm(form, isNew, hasImage) {
  const errors = {}
  if (!form.name.trim()) errors.name = 'Product name is required.'
  if (!CATEGORIES.includes(form.category)) errors.category = 'Choose a category.'

  const price = Number(form.price)
  if (form.price === '' || !Number.isInteger(price) || price <= 0) {
    errors.price = 'Enter a price in whole rupees, greater than 0.'
  }

  if (form.discount_price !== '') {
    const discount = Number(form.discount_price)
    if (!Number.isInteger(discount) || discount <= 0) {
      errors.discount_price = 'Enter a whole number, or leave it empty.'
    } else if (Number.isInteger(price) && discount >= price) {
      errors.discount_price = 'Discount price must be lower than the price.'
    }
  }

  const stock = Number(form.stock)
  if (form.stock === '' || !Number.isInteger(stock) || stock < 0) {
    errors.stock = 'Enter stock as a whole number, 0 or more.'
  }

  if (isNew && !hasImage) {
    errors.image = 'Add a product photo.'
  }
  return errors
}

function ProductForm({ initial, onSaved, onCancel }) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          name: initial.name || '',
          brand: initial.brand || '',
          category: initial.category || 'Paddles',
          price: String(initial.price ?? ''),
          discount_price:
            initial.discount_price === null || initial.discount_price === undefined
              ? ''
              : String(initial.discount_price),
          stock: String(initial.stock ?? ''),
          description: initial.description || '',
          specs: specsToText(initial.specs),
          is_active: initial.is_active !== false,
        }
      : emptyForm()
  )
  const [imageFiles, setImageFiles] = useState([])
  const [previewUrls, setPreviewUrls] = useState(() =>
    (initial?.images || [])
      .map((img) => getImageUrl(img?.url))
      .filter(Boolean)
  )
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  const isNew = !initial

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  async function handleFiles(e) {
    const selected = Array.from(e.target.files || []).slice(0, 5)
    if (selected.length === 0) return
    for (const file of selected) {
      const problem = validateImageFile(file)
      if (problem) {
        setErrors((prev) => ({ ...prev, image: problem }))
        return
      }
    }
    setErrors((prev) => ({ ...prev, image: '' }))
    const optimized = await Promise.all(selected.map((f) => optimizeImageForUpload(f)))
    setImageFiles(optimized)
    setPreviewUrls(optimized.map((file) => URL.createObjectURL(file)))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaveError('')
    const nextErrors = validateProductForm(
      form,
      isNew,
      imageFiles.length > 0 || previewUrls.length > 0
    )
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const values = {
      name: form.name,
      brand: form.brand,
      category: form.category,
      price: Number(form.price),
      discount_price: form.discount_price === '' ? null : Number(form.discount_price),
      stock: Number(form.stock),
      description: form.description,
      specs: textToSpecs(form.specs),
      is_active: form.is_active,
    }

    setSaving(true)
    try {
      if (isNew) {
        await createAdminProduct(values, imageFiles)
      } else {
        await updateAdminProduct(initial.id, values, imageFiles)
      }
      onSaved()
    } catch (err) {
      setSaveError(
        err?.response?.data?.error || err?.message || 'Could not save. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-card rounded-2xl p-5 border border-gray-100 shadow-xs space-y-4"
    >
      <h2 className="text-xl font-semibold text-ink">
        {isNew ? 'Add product' : `Edit ${initial.name}`}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Product name" id="p-name" error={errors.name}>
          <input id="p-name" value={form.name} onChange={(e) => setField('name', e.target.value)} className={inputClass} />
        </Field>
        <Field label="Brand" id="p-brand">
          <input id="p-brand" value={form.brand} onChange={(e) => setField('brand', e.target.value)} className={inputClass} />
        </Field>
        <Field label="Category" id="p-category" error={errors.category}>
          <select id="p-category" value={form.category} onChange={(e) => setField('category', e.target.value)} className={inputClass}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="Stock" id="p-stock" error={errors.stock}>
          <input id="p-stock" inputMode="numeric" value={form.stock} onChange={(e) => setField('stock', e.target.value)} className={inputClass} />
        </Field>
        <Field label="Price (₹)" id="p-price" error={errors.price}>
          <input id="p-price" inputMode="numeric" value={form.price} onChange={(e) => setField('price', e.target.value)} className={inputClass} />
        </Field>
        <Field label="Discount price (₹, optional)" id="p-discount" error={errors.discount_price}>
          <input id="p-discount" inputMode="numeric" value={form.discount_price} onChange={(e) => setField('discount_price', e.target.value)} className={inputClass} />
        </Field>
      </div>

      <Field label="Description" id="p-desc">
        <textarea id="p-desc" rows={3} value={form.description} onChange={(e) => setField('description', e.target.value)} className={inputClass} />
      </Field>

      <Field label="Specifications (one per line, like “weight: 220 g”)" id="p-specs">
        <textarea id="p-specs" rows={5} value={form.specs} onChange={(e) => setField('specs', e.target.value)} className={inputClass} />
      </Field>

      <div>
        <label htmlFor="p-image" className="block font-semibold mb-1">
          Product photos (up to 5 images — JPG, PNG, or WebP; large photos are auto-optimized in HD)
        </label>
        <input
          id="p-image"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFiles}
          className="block w-full min-h-[44px] text-base"
        />
        {errors.image && <p className="mt-1 text-sm text-danger">{errors.image}</p>}
        {previewUrls.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-3">
            {previewUrls.map((url, idx) => (
              <div key={idx} className="w-24">
                <ImageWithFallback
                  src={url}
                  alt={`Photo preview ${idx + 1}`}
                  width={400}
                  height={400}
                  className="w-full h-24 object-cover rounded-xl border border-gray-200"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
        <input type="checkbox" checked={form.is_active} onChange={(e) => setField('is_active', e.target.checked)} className="w-5 h-5 accent-primary" />
        <span className="font-semibold">Show in shop</span>
      </label>

      {saveError && (
        <p role="alert" className="text-sm text-danger font-semibold">{saveError}</p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save product'}
        </Button>
        <Button variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

function Field({ label, id, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="block font-semibold mb-1">{label}</label>
      {children}
      {error && <p className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  )
}

export default function ProductsTab() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | product
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [actionError, setActionError] = useState('')

  async function load() {
    setLoadError('')
    try {
      const data = await getAllProductsForAdmin()
      setProducts(data.items || [])
    } catch {
      setLoadError('Could not load products.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleDelete(id) {
    setActionError('')
    try {
      await deleteAdminProduct(id)
      setConfirmDeleteId(null)
      await load()
    } catch (err) {
      setActionError(err?.message || 'Could not delete the product.')
    }
  }

  if (editing) {
    return (
      <ProductForm
        initial={editing === 'new' ? null : editing}
        onSaved={async () => {
          setEditing(null)
          await load()
        }}
        onCancel={() => setEditing(null)}
      />
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-gray-700">{products.length} products</p>
        <Button onClick={() => setEditing('new')}>
          <Plus className="w-5 h-5" aria-hidden="true" />
          Add product
        </Button>
      </div>

      {actionError && <p role="alert" className="text-sm text-danger font-semibold">{actionError}</p>}

      {loading && <Skeleton className="h-40" />}
      {loadError && <p role="alert" className="text-danger font-semibold">{loadError}</p>}

      <ul className="space-y-3">
        {products.map((p) => (
          <li key={p.id} className="bg-card rounded-2xl p-4 border border-gray-100 shadow-xs flex gap-4 items-start">
            <div className="w-20 shrink-0">
              <ImageWithFallback
                src={getImageUrl(p.images?.[0]?.url)}
                alt={p.name}
                width={400}
                height={400}
                className="w-full h-auto rounded-lg"
              />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <p className="font-semibold text-ink truncate">
                {p.brand ? `${p.brand} ` : ''}{p.name}
              </p>
              <p className="text-sm text-gray-600">
                {p.category} · Stock {p.stock} · {p.is_active ? 'Shown' : 'Hidden'}
              </p>
              <Price price={p.price} discountPrice={p.discount_price} />

              {confirmDeleteId === p.id ? (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <span className="font-semibold">Delete this product?</span>
                  <Button variant="danger" onClick={() => handleDelete(p.id)}>Yes, delete</Button>
                  <Button variant="outline" onClick={() => setConfirmDeleteId(null)}>No</Button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button variant="outline" onClick={() => setEditing(p)}>
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                    Edit
                  </Button>
                  <Button variant="outline" onClick={() => setConfirmDeleteId(p.id)}>
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    Delete
                  </Button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
