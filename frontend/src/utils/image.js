// Client-side checks and resizing for product photos before upload.
// Real uploads go to the backend as multipart; mock mode keeps a small WebP
// data URL in localStorage so the photo survives a page reload.

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export function validateImageFile(file) {
  if (!file) return 'Choose a product photo.'
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Use a JPG, PNG, or WebP photo.'
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Photo must be 5 MB or smaller.'
  }
  return ''
}

export async function compressImageToDataUrl(file, maxSize = 800, quality = 0.82) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height)
  bitmap.close?.()

  return { dataUrl: canvas.toDataURL('image/webp', quality), width, height }
}
