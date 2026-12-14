import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import { adminLogin, getAdminToken } from '../../api/adminAuth'
import Button from '../../components/Button'

const inputClass =
  'w-full min-h-[44px] rounded-xl border-2 border-gray-300 bg-white px-3 py-2 text-base focus:border-primary focus:outline-none'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (getAdminToken()) navigate('/admin', { replace: true })
  }, [navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }
    setSubmitting(true)
    try {
      await adminLogin({ email: email.trim(), password })
      navigate('/admin', { replace: true })
    } catch (err) {
      // Same message for wrong email or wrong password, on purpose.
      setError(
        err?.response?.status === 401 || err?.status === 401
          ? 'Email or password is wrong'
          : 'Could not log in. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="bg-card rounded-2xl p-5 sm:p-6 shadow-xs border border-gray-100 max-w-md mx-auto space-y-5">
      <div className="flex items-center gap-2">
        <LogIn className="w-6 h-6 text-primary-dark" aria-hidden="true" />
        <h1 className="text-2xl font-semibold text-ink">Owner login</h1>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="admin-email" className="block font-semibold mb-1">
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="admin-password" className="block font-semibold mb-1">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="text-right">
          <Link
            to="/admin/forgot-password"
            className="text-sm font-semibold text-primary-dark hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        {error && (
          <p role="alert" className="text-sm text-danger font-semibold">
            {error}
          </p>
        )}

        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
    </section>
  )
}
