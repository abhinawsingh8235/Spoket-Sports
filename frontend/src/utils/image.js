// Client-side checks and high-quality optimization for product photos before upload.
// Real uploads go to the backend as multipart; mock mode keeps a WebP
// data URL in localStorage so the photo survives a page reload.

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const MAX_RAW_INPUT_BYTES = 25 * 1024 * 1024

export function validateImageFile(file) {
  if (!file) return 'Choose a product photo.'
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Use a JPG, PNG, or WebP photo.'
  }
  if (file.size > MAX_RAW_INPUT_BYTES) {
    return 'Photo must be 25 MB or smaller.'
  }
  return ''
}

// Keeps files <= 5 MB untouched; automatically optimizes larger high-res photos
// to crisp 1800px WebP/JPEG so they stay sharp while fitting under the 5 MB upload limit.
export async function optimizeImageForUpload(file, maxDimension = 1800, quality = 0.9) {
  if (!file || file.size <= MAX_IMAGE_BYTES) return file

  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height)
  bitmap.close?.()

  const outputType = file.type === 'image/png' ? 'image/webp' : file.type
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, outputType, quality)
  )
  if (!blob) return file

  const ext = outputType === 'image/webp' ? 'webp' : 'jpg'
  const baseName = file.name.replace(/\.[^.]+$/, '')
  return new File([blob], `${baseName}.${ext}`, { type: outputType })
}

export async function compressImageToDataUrl(file, maxSize = 1200, quality = 0.88) {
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
