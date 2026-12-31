import { useEffect, useState } from 'react'
import { getSettings, saveSettings, DEFAULT_SETTINGS } from '../../api/settings'
import Button from '../Button'
import Skeleton from '../Skeleton'

const inputClass =
  'w-full min-h-[42px] rounded-lg border border-border bg-white px-3.5 py-2 text-sm text-ink focus:border-ink focus:outline-none transition-colors'

function Field({ id, label, children, error }) {
  return (
    <div>
      <label htmlFor={id} className="block font-semibold mb-1">{label}</label>
      {children}
      {error && <p className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  )
}

function validate(form) {
  const errors = {}
  if (!form.shop_name.trim()) errors.shop_name = 'Shop name is required.'
  if (!/^[\d\s+]{10,15}$/.test(form.phone.trim())) errors.phone = 'Enter a valid phone number.'
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = 'Enter a valid email address.'
  if (!form.address.trim()) errors.address = 'Address is required.'
  ;['delivery_charge', 'free_delivery_above', 'cod_limit'].forEach((key) => {
    const n = Number(form[key])
    if (form[key] === '' || !Number.isInteger(n) || n < 0) {
      errors[key] = 'Enter a whole number of rupees, 0 or more.'
    }
  })
  return errors
}

export default function SettingsTab() {
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getSettings()
      .then((data) => {
        setForm({
          shop_name: data.shop_name ?? DEFAULT_SETTINGS.shop_name,
          phone: data.phone ?? '',
          email: data.email ?? '',
          address: data.address ?? '',
          gstin: data.gstin ?? '',
          delivery_charge: String(data.delivery_charge ?? ''),
          free_delivery_above: String(data.free_delivery_above ?? ''),
          cod_limit: String(data.cod_limit ?? ''),
        })
      })
      .catch(() => setStatus('Could not load settings.'))
  }, [])

  if (!form) return <Skeleton className="h-64" />

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setStatus('')
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('')
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      await saveSettings({
        shop_name: form.shop_name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        gstin: form.gstin.trim(),
        delivery_charge: Number(form.delivery_charge),
        free_delivery_above: Number(form.free_delivery_above),
        cod_limit: Number(form.cod_limit),
      })
      setStatus('Settings saved.')
    } catch (err) {
      setStatus(err?.message || 'Could not save settings.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="bg-white rounded-[14px] p-6 sm:p-8 border border-border space-y-5 max-w-2xl mx-auto">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="s-shop" label="Shop name" error={errors.shop_name}>
          <input id="s-shop" value={form.shop_name} onChange={(e) => setField('shop_name', e.target.value)} className={inputClass} />
        </Field>
        <Field id="s-gstin" label="GSTIN">
          <input id="s-gstin" value={form.gstin} onChange={(e) => setField('gstin', e.target.value)} className={inputClass} />
        </Field>
        <Field id="s-phone" label="Phone" error={errors.phone}>
          <input id="s-phone" inputMode="tel" value={form.phone} onChange={(e) => setField('phone', e.target.value)} className={inputClass} />
        </Field>
        <Field id="s-email" label="Email" error={errors.email}>
          <input id="s-email" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} className={inputClass} />
        </Field>
      </div>

      <Field id="s-address" label="Address" error={errors.address}>
        <textarea id="s-address" rows={2} value={form.address} onChange={(e) => setField('address', e.target.value)} className={inputClass} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field id="s-delivery" label="Delivery charge (₹)" error={errors.delivery_charge}>
          <input id="s-delivery" inputMode="numeric" value={form.delivery_charge} onChange={(e) => setField('delivery_charge', e.target.value)} className={inputClass} />
        </Field>
        <Field id="s-free" label="Free delivery above (₹)" error={errors.free_delivery_above}>
          <input id="s-free" inputMode="numeric" value={form.free_delivery_above} onChange={(e) => setField('free_delivery_above', e.target.value)} className={inputClass} />
        </Field>
        <Field id="s-cod" label="COD limit (₹)" error={errors.cod_limit}>
          <input id="s-cod" inputMode="numeric" value={form.cod_limit} onChange={(e) => setField('cod_limit', e.target.value)} className={inputClass} />
        </Field>
      </div>

      {status && (
        <p role="status" className={`text-sm font-semibold ${status === 'Settings saved.' ? 'text-success' : 'text-danger'}`}>
          {status}
        </p>
      )}

      <Button type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Save settings'}
      </Button>
    </form>
  )
}
