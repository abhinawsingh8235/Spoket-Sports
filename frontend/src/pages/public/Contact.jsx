import { useState } from 'react'
import { Phone, MessageCircle, Mail, MapPin, ExternalLink, CheckCircle2 } from 'lucide-react'
import { submitEnquiry } from '../../api/enquiries'
import Button from '../../components/Button'

const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Green+Signature+Complex+Vesu+Surat+395007'

export default function Contact() {
  const [form, setForm] = useState({ name: '', phone: '', message: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState('')

  function handleChange(field) {
    return (e) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }))
      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitError('')

    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Name is required.'
    if (!/^\d{10}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Enter a valid 10-digit phone number.'
    }
    if (!form.message.trim()) nextErrors.message = 'Please enter your message.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    try {
      await submitEnquiry({
        name: form.name.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
      })
      setSubmitted(true)
      setForm({ name: '', phone: '', message: '' })
    } catch (err) {
      setSubmitError(
        err?.response?.data?.error ||
          'Could not send enquiry. Please call or WhatsApp us.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <section className="bg-white rounded-[14px] p-6 sm:p-8 border border-border space-y-5">
        <div>
          <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
            Enquire Now
          </h1>
          <p className="text-sm text-muted mt-1">
            Ask about paddle weights, bulk orders, or availability.
          </p>
        </div>

        {submitted && (
          <div
            role="status"
            className="flex items-center gap-2.5 rounded-xl bg-green-50 border border-success/30 px-4 py-3 text-success font-semibold"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Thank you, we will contact you soon.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="contact-name"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              Name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={form.name}
              onChange={handleChange('name')}
              placeholder="Your name"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 bg-white text-base text-ink"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-danger">{errors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-phone"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              Phone
            </label>
            <input
              id="contact-phone"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              required
              value={form.phone}
              onChange={handleChange('phone')}
              placeholder="10-digit mobile number"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 bg-white text-base text-ink"
            />
            {errors.phone && (
              <p className="mt-1 text-sm text-danger">{errors.phone}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              value={form.message}
              onChange={handleChange('message')}
              placeholder="Tell us which product or quantity you are looking for"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-base text-ink"
            />
            {errors.message && (
              <p className="mt-1 text-sm text-danger">{errors.message}</p>
            )}
          </div>

          {submitError && (
            <p role="alert" className="text-sm text-danger font-semibold">
              {submitError}
            </p>
          )}

          <Button type="submit" variant="enquire" disabled={submitting}>
            {submitting ? 'Sending...' : 'Submit enquiry'}
          </Button>
        </form>
      </section>

      {/* Direct contact options (no embedded map per Section 5.1) */}
      <section className="bg-white rounded-[14px] p-6 sm:p-8 border border-border space-y-4">
        <h2 className="font-serif text-2xl font-normal tracking-[-0.015em] text-ink">
          Direct Contact
        </h2>

        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href="tel:+917984271855"
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-ink hover:bg-black text-white text-sm font-medium transition-colors"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            <span>Call 79842 71855</span>
          </a>

          <a
            href="https://wa.me/917984271855"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-success hover:bg-[#167e43] text-white text-sm font-medium transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>

        <div className="space-y-2.5 pt-1 text-base text-ink">
          <p className="flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-primary-dark shrink-0" aria-hidden="true" />
            <a href="mailto:spoketsports@gmail.com" className="hover:underline">
              spoketsports@gmail.com
            </a>
          </p>

          <p className="flex items-start gap-2.5 text-gray-700">
            <MapPin
              className="w-5 h-5 text-primary-dark shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              Shop no. TF-416, 4th floor, Lift no. 3, Green Signature Complex,
              Near Rebounce, Vesu, Surat 395007
            </span>
          </p>

          <div>
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-primary-dark font-semibold hover:underline"
            >
              <span>Get directions</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
