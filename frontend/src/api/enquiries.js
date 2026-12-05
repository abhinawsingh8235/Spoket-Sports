import apiClient from './client'

const useMock = () => import.meta.env.VITE_USE_MOCK === 'true'
const MOCK_ENQUIRIES_KEY = 'spoket_mock_enquiries'

export function readMockEnquiries() {
  try {
    const raw = localStorage.getItem(MOCK_ENQUIRIES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function writeMockEnquiries(list) {
  try {
    localStorage.setItem(MOCK_ENQUIRIES_KEY, JSON.stringify(list))
  } catch {
    // Ignore storage errors
  }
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
