import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db.js'
import { HttpError } from '../errors.js'
import { requireAdmin, optionalAdmin } from '../middleware/auth.js'
import { photoUpload } from '../middleware/upload.js'
import { saveProductPhoto, removePhoto } from '../services/images.js'
import { toProduct } from '../services/mappers.js'

const router = Router()

const CATEGORIES = ['Paddles', 'Balls', 'Bags', 'Accessories']

// Form fields arrive as text (multipart), so numbers are converted here.
const productSchema = z
  .object({
    name: z.string().trim().min(1, 'Product name is required.').max(150),
    brand: z.string().trim().max(60).optional().default(''),
    category: z.enum(CATEGORIES, { message: 'Choose a category.' }),
    price: z.coerce.number().int('Enter a price in whole rupees.').positive('Enter a price greater than 0.'),
    discount_price: z.preprocess(
      (v) => (v === '' || v === undefined || v === null ? null : v),
      z.coerce.number().int('Enter a whole number, or leave it empty.').positive().nullable()
    ),
    stock: z.coerce.number().int('Enter stock as a whole number.').min(0, 'Stock cannot be negative.'),
    description: z.string().trim().max(2000).optional().default(''),
    specs: z
      .string()
      .optional()
      .default('{}')
      .transform((text, ctx) => {
        try {
          const value = JSON.parse(text || '{}')
          if (value && typeof value === 'object' && !Array.isArray(value)) return value
        } catch {
          // handled below
        }
        ctx.addIssue({ code: 'custom', message: 'Specifications are not valid.' })
        return z.NEVER
      }),
    is_active: z.preprocess((v) => v === true || v === 'true', z.boolean()),
  })
  .refine((d) => d.discount_price === null || d.discount_price < d.price, {
    message: 'Discount price must be lower than the price.',
    path: ['discount_price'],
  })

async function imagesFor(ids) {
  const map = new Map()
  if (ids.length === 0) return map
  const [rows] = await pool.query(
    'SELECT product_id, url, width, height FROM product_images WHERE product_id IN (?) ORDER BY position, id',
    [ids]
  )
  for (const row of rows) {
    if (!map.has(row.product_id)) map.set(row.product_id, [])
    map.get(row.product_id).push(row)
  }
  return map
}

async function fetchProduct(id) {
  const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id])
  if (rows.length === 0) return null
  const images = (await imagesFor([id])).get(id) || []
  return toProduct(rows[0], images)
}

function escapeLike(text) {
  return text.replace(/[\\%_]/g, (c) => `\\${c}`)
}

// Public list: only products that are switched on.
// Owner list (?include=all with a valid token): every product.
router.get('/', optionalAdmin, async (req, res) => {
  const where = []
  const params = []
  const includeAll = req.query.include === 'all' && req.isAdmin

  if (!includeAll) where.push('is_active = 1')

  const category = typeof req.query.category === 'string' ? req.query.category : ''
  if (category && category !== 'All') {
    where.push('category = ?')
    params.push(category)
  }

  const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
  if (q) {
    where.push('(name LIKE ? OR brand LIKE ?)')
    const pattern = `%${escapeLike(q)}%`
    params.push(pattern, pattern)
  }

  const orderBy = {
    price_asc: 'COALESCE(discount_price, price) ASC',
    price_desc: 'COALESCE(discount_price, price) DESC',
  }[req.query.sort] || 'id DESC'

  const sql = `SELECT * FROM products ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY ${orderBy}`
  const [rows] = await pool.query(sql, params)
  const images = await imagesFor(rows.map((r) => r.id))
  res.json({ items: rows.map((r) => toProduct(r, images.get(r.id) || [])) })
})

router.get('/:id', optionalAdmin, async (req, res) => {
  const product = await fetchProduct(Number(req.params.id))
  if (!product || (!product.is_active && !req.isAdmin)) {
    throw new HttpError(404, 'Product not found')
  }
  res.json(product)
})

router.post('/', requireAdmin, photoUpload, async (req, res) => {
  const data = productSchema.parse(req.body)
  const files = Array.isArray(req.files) ? req.files : req.file ? [req.file] : []
  if (files.length === 0) throw new HttpError(400, 'Add a product photo.')

  const photos = []
  try {
    for (const file of files) {
      photos.push(await saveProductPhoto(file.buffer))
    }
  } catch (err) {
    for (const p of photos) await removePhoto(p.url)
    throw err
  }

  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    const [result] = await conn.query(
      `INSERT INTO products (name, brand, category, price, discount_price, stock, description, specs, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.brand,
        data.category,
        data.price,
        data.discount_price,
        data.stock,
        data.description,
        JSON.stringify(data.specs),
        data.is_active ? 1 : 0,
      ]
    )
    for (let i = 0; i < photos.length; i += 1) {
      const photo = photos[i]
      await conn.query(
        'INSERT INTO product_images (product_id, url, width, height, position) VALUES (?, ?, ?, ?, ?)',
        [result.insertId, photo.url, photo.width, photo.height, i]
      )
    }
    await conn.commit()
    res.status(201).json(await fetchProduct(result.insertId))
  } catch (err) {
    await conn.rollback()
    for (const p of photos) await removePhoto(p.url)
    throw err
  } finally {
    conn.release()
  }
})

router.put('/:id', requireAdmin, photoUpload, async (req, res) => {
  const id = Number(req.params.id)
  const data = productSchema.parse(req.body)
  const [existing] = await pool.query('SELECT id FROM products WHERE id = ?', [id])
  if (existing.length === 0) throw new HttpError(404, 'Product not found')

  const files = Array.isArray(req.files) ? req.files : req.file ? [req.file] : []
  const newPhotos = []
  try {
    for (const file of files) {
      newPhotos.push(await saveProductPhoto(file.buffer))
    }
  } catch (err) {
    for (const p of newPhotos) await removePhoto(p.url)
    throw err
  }

  const conn = await pool.getConnection()
  let oldUrls = []
  try {
    await conn.beginTransaction()
    await conn.query(
      `UPDATE products SET name=?, brand=?, category=?, price=?, discount_price=?, stock=?,
         description=?, specs=?, is_active=? WHERE id=?`,
      [
        data.name,
        data.brand,
        data.category,
        data.price,
        data.discount_price,
        data.stock,
        data.description,
        JSON.stringify(data.specs),
        data.is_active ? 1 : 0,
        id,
      ]
    )
    if (newPhotos.length > 0) {
      const [old] = await conn.query('SELECT url FROM product_images WHERE product_id = ?', [id])
      oldUrls = old.map((o) => o.url)
      await conn.query('DELETE FROM product_images WHERE product_id = ?', [id])
      for (let i = 0; i < newPhotos.length; i += 1) {
        const photo = newPhotos[i]
        await conn.query(
          'INSERT INTO product_images (product_id, url, width, height, position) VALUES (?, ?, ?, ?, ?)',
          [id, photo.url, photo.width, photo.height, i]
        )
      }
    }
    await conn.commit()
  } catch (err) {
    await conn.rollback()
    for (const p of newPhotos) await removePhoto(p.url)
    throw err
  } finally {
    conn.release()
  }

  for (const url of oldUrls) await removePhoto(url)
  res.json(await fetchProduct(id))
})

router.delete('/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id)
  const [images] = await pool.query('SELECT url FROM product_images WHERE product_id = ?', [id])
  const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id])
  if (result.affectedRows === 0) throw new HttpError(404, 'Product not found')
  for (const img of images) await removePhoto(img.url)
  res.json({ ok: true })
})

export default router
