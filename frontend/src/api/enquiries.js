import apiClient from './client'
import { readJSON, writeJSON, MOCK_KEYS } from './mockStore'

const useMock = () => import.meta.env.VITE_USE_MOCK === 'true'

export function readMockEnquiries() {
  const list = readJSON(MOCK_KEYS.enquiries, [])
  return Array.isArray(list) ? list : []
}

export function writeMockEnquiries(list) {
  return writeJSON(MOCK_KEYS.enquiries, list)
}

export async function submitEnquiry({ name, phone, message }) {
  if (useMock()) {
    const existing = readMockEnquiries()
    const entry = {
      id: Date.now(),
      name,
      phone,
      message,
      is_done: false,
      created_at: new Date().toISOString(),
    }
    writeMockEnquiries([entry, ...existing])
    return { ok: true }
  }

  const { data } = await apiClient.post('/enquiries', { name, phone, message })
  return data
}

// Admin
export async function getAdminEnquiries() {
  if (useMock()) {
    return { items: readMockEnquiries() }
  }
  const { data } = await apiClient.get('/enquiries')
  return data
}

export async function setEnquiryDone(id, isDone) {
  if (useMock()) {
    const list = readMockEnquiries()
    const index = list.findIndex((e) => String(e.id) === String(id))
    if (index < 0) throw new Error('Enquiry not found')
    const updated = { ...list[index], is_done: isDone }
    const next = [...list]
    next[index] = updated
    writeMockEnquiries(next)
    return updated
  }
  const { data } = await apiClient.patch(`/enquiries/${id}`, { is_done: isDone })
  return data
}
