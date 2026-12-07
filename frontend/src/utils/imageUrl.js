const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api'

const BACKEND_ORIGIN = new URL(API_BASE_URL, window.location.origin).origin

export function getImageUrl(path) {
  if (!path) return ''

  // Keep absolute URLs and locally generated image previews unchanged.
  if (/^(https?:|data:|blob:)/i.test(path)) {
    return path
  }

  // Resolve backend uploads against port 4000, not Vite port 5173.
  return new URL(path, `${BACKEND_ORIGIN}/`).href
}