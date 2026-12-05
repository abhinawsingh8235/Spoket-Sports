import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api',
  timeout: 15000,
})

apiClient.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('spoket_admin_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch {
    // Ignore storage access errors
  }
  return config
})

export default apiClient
