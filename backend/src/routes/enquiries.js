import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db.js'
import { requireAdmin } from '../middleware/auth.js'
import { toEnquiry } from '../services/mappers.js'

const router = Router()

const enquirySchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(120),
  phone: z.string().trim().regex(/^\d{10}$/, 'Enter a valid 10-digit phone number.'),
  message: z.string().trim().min(1, 'Please enter your message.').max(2000),
})

// Anyone can send an enquiry.
router.post('/', async (req, res) => {
  const data = enquirySchema.parse(req.body)
  await pool.query('INSERT INTO enquiries (name, phone, message) VALUES (?, ?, ?)', [
    data.name,
    data.phone,
    data.message,
  ])
  res.status(201).json({ ok: true })
})

router.get('/', requireAdmin, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM enquiries ORDER BY id DESC')
  res.json({ items: rows.map(toEnquiry) })
})

const doneSchema = z.object({ is_done: z.boolean({ message: 'is_done must be true or false.' }) })

router.patch('/:id', requireAdmin, async (req, res) => {
  const { is_done } = doneSchema.parse(req.body)
  const [result] = await pool.query('UPDATE enquiries SET is_done = ? WHERE id = ?', [
    is_done ? 1 : 0,
    Number(req.params.id),
  ])
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: 'Enquiry not found' })
  }
  const [rows] = await pool.query('SELECT * FROM enquiries WHERE id = ?', [Number(req.params.id)])
  res.json(toEnquiry(rows[0]))
})

export default router
