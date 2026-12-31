import multer from 'multer'
import { HttpError } from '../errors.js'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// Up to 5 photos, field name "images", kept in memory, max 5 MB each.
export const photoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter(req, file, cb) {
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      return cb(new HttpError(400, 'Use a JPG, PNG, or WebP photo.'))
    }
    cb(null, true)
  },
}).array('images', 5)
