import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import sharp from 'sharp'
import { config } from '../config.js'
import { HttpError } from '../errors.js'

const PRODUCT_SUBDIR = path.join('products')

// Resize to at most 1000 px wide and save as WebP. Returns the public URL.
export async function saveProductPhoto(buffer) {
  let out
  try {
    out = await sharp(buffer)
      .rotate()
      .resize({ width: 1000, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer({ resolveWithObject: true })
  } catch {
    throw new HttpError(400, 'Could not read this photo. Try a different file.')
  }

  const dir = path.join(config.uploadDir, PRODUCT_SUBDIR)
  await fs.mkdir(dir, { recursive: true })
  const fileName = `${crypto.randomUUID()}.webp`
  await fs.writeFile(path.join(dir, fileName), out.data)

  return {
    url: `/uploads/${PRODUCT_SUBDIR}/${fileName}`,
    width: out.info.width,
    height: out.info.height,
  }
}

// Deletes a file we saved earlier. Ignores anything outside /uploads.
export async function removePhoto(url) {
  if (!url || !url.startsWith('/uploads/')) return
  const filePath = path.join(config.uploadDir, url.slice('/uploads/'.length))
  await fs.rm(filePath, { force: true })
}
