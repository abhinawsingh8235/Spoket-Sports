import { useEffect, useState } from 'react'
import { getAdminEnquiries, setEnquiryDone } from '../../api/enquiries'
import Button from '../Button'
import Skeleton from '../Skeleton'

export default function EnquiriesTab() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setError('')
    try {
      const data = await getAdminEnquiries()
      setItems(data.items || [])
    } catch {
      setError('Could not load enquiries.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function toggleDone(enquiry) {
    setError('')
    try {
      await setEnquiryDone(enquiry.id, !enquiry.is_done)
      await load()
    } catch (err) {
      setError(err?.message || 'Could not update the enquiry.')
    }
  }

  if (loading) return <Skeleton className="h-40" />

  return (
    <section className="space-y-4">
      {error && <p role="alert" className="text-sm text-danger font-semibold">{error}</p>}
      {items.length === 0 && <p className="text-gray-700">No enquiries yet.</p>}

      <ul className="space-y-3">
        {items.map((e) => (
          <li
            key={e.id}
            className={`bg-card rounded-2xl p-4 border border-gray-100 shadow-xs space-y-2 ${
              e.is_done ? 'opacity-60' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-ink">{e.name} · {e.phone}</p>
              <p className="text-xs text-gray-600">{new Date(e.created_at).toLocaleString('en-IN')}</p>
            </div>
            <p className="text-gray-800 whitespace-pre-line">{e.message}</p>
            <div className="flex flex-wrap gap-2">
              <a href={`tel:+91${String(e.phone).replace(/\D/g, '')}`} className="inline-flex items-center min-h-[44px] px-4 rounded-xl border-2 border-gray-300 font-semibold hover:border-primary">
                Call
              </a>
              <a href={`https://wa.me/91${String(e.phone).replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-[44px] px-4 rounded-xl border-2 border-gray-300 font-semibold hover:border-primary">
                WhatsApp
              </a>
              <Button variant={e.is_done ? 'outline' : 'enquire'} onClick={() => toggleDone(e)}>
                {e.is_done ? 'Mark not done' : 'Mark done'}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
