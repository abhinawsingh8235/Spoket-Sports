import apiClient from './client'

const TOKEN_KEY = 'spoket_admin_token'
const useMock = () => import.meta.env.VITE_USE_MOCK === 'true'

// Mock-mode owner login only. The real login is checked by the backend.
export const MOCK_ADMIN_EMAIL = 'owner@spoket.test'
export const MOCK_ADMIN_PASSWORD = 'spoket123'

export function getAdminToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function clearAdminToken() {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Ignore storage errors
  }
}

function saveAdminToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    // Ignore storage errors
  }
}

export async function adminLogin({ email, password }) {
  if (useMock()) {
    if (email === MOCK_ADMIN_EMAIL && password === MOCK_ADMIN_PASSWORD) {
      saveAdminToken('mock-admin-token')
      return { token: 'mock-admin-token' }
    }
    const err = new Error('Email or password is wrong')
    err.status = 401
    throw err
  }

  const { data } = await apiClient.post('/auth/login', { email, password })
  saveAdminToken(data.token)
  return data
}

export function adminLogout() {
  clearAdminToken()
}


export async function requestPasswordReset(email) {
  const { data } = await apiClient.post('/auth/forgot-password', {
    email,
  })
  return data
}

export async function resetAdminPassword({ token, password }) {
  const { data } = await apiClient.post('/auth/reset-password', {
    token,
    password,
  })
  return data
}
