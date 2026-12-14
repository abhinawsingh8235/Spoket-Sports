import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { KeyRound } from 'lucide-react'
import { resetAdminPassword } from '../../api/adminAuth'
import Button from '../../components/Button'

const inputClass =
  'w-full min-h-[44px] rounded-xl border-2 border-gray-300 bg-white px-3 py-2 text-base focus:border-primary focus:outline-none'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!token) {
      setError('Reset link is missing or invalid.')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)

    try {
      const data = await resetAdminPassword({ token, password })
      setSuccess(data.message || 'Password reset successfully.')
      setTimeout(() => navigate('/admin/login', { replace: true }), 2000)
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          'Could not reset password. The link may have expired.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="bg-card rounded-2xl p-5 sm:p-6 shadow-xs border border-gray-100 max-w-md mx-auto space-y-5">
      <div className="flex items-center gap-2">
        <KeyRound className="w-6 h-6 text-primary-dark" aria-hidden="true" />
        <h1 className="text-2xl font-semibold text-ink">Reset password</h1>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="password" className="block text-sm font-semibold mb-1">
            New password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            placeholder="At least 8 characters"
          />
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-semibold mb-1">
            Confirm new password
          </label>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputClass}
            placeholder="Re-enter your password"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-danger font-semibold">
            {error}
          </p>
        )}

        {success && (
          <p role="status" className="text-sm text-green-700 font-semibold">
            {success}
          </p>
        )}

        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? 'Updating…' : 'Reset password'}
        </Button>
      </form>

      <Link
        to="/admin/login"
        className="text-sm font-semibold text-primary-dark hover:underline"
      >
        Back to owner login
      </Link>
    </section>
  )
}
