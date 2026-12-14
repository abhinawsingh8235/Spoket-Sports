import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail } from 'lucide-react'
import { requestPasswordReset } from '../../api/adminAuth'
import Button from '../../components/Button'

const inputClass =
  'w-full min-h-[44px] rounded-xl border-2 border-gray-300 bg-white px-3 py-2 text-base focus:border-primary focus:outline-none'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!email.trim()) {
      setError('Enter your email address.')
      return
    }

    setSubmitting(true)

    try {
      const data = await requestPasswordReset(email.trim())
      setMessage(data.message)
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          'Could not process your request. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="bg-card rounded-2xl p-5 sm:p-6 shadow-xs border border-gray-100 max-w-md mx-auto space-y-5">
      <div className="flex items-center gap-2">
        <Mail className="w-6 h-6 text-primary-dark" aria-hidden="true" />
        <h1 className="text-2xl font-semibold text-ink">Forgot password?</h1>
      </div>

      <p className="text-sm text-gray-600">
        Enter your owner account email address. If an account exists, we'll
        send you a password reset link.
      </p>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-semibold mb-1">
            Email address
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="Enter your email"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-danger font-semibold">
            {error}
          </p>
        )}

        {message && (
          <p role="status" className="text-sm text-green-700 font-semibold">
            {message}
          </p>
        )}

        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? 'Sending…' : 'Send reset link'}
        </Button>
      </form>

      <Link
        to="/admin/login"
        className="inline-flex items-center gap-2 text-sm font-semibold text-primary-dark hover:underline"
      >
        <ArrowLeft size={16} />
        Back to owner login
      </Link>
    </section>
  )
}
