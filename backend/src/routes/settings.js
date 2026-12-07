import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db.js'
import { requireAdmin } from '../middleware/auth.js'
import { toSettings } from '../services/mappers.js'

const router = Router()

const wholeRupees = (label) =>
  z.coerce
    .number({ message: `${label} must be a number.` })
    .int(`${label} must be a whole number of rupees.`)
    .min(0, `${label} cannot be negative.`)

const settingsSchema = z.object({
  shop_name: z.string().trim().min(1, 'Shop name is required.').max(120),
  phone: z.string().trim().regex(/^[\d\s+]{10,15}$/, 'Enter a valid phone number.'),
  email: z.string().trim().email('Enter a valid email address.').max(190),
  address: z.string().trim().min(5, 'Address is required.').max(400),
  gstin: z.string().trim().max(20).optional().default(''),
  delivery_charge: wholeRupees('Delivery charge'),
  free_delivery_above: wholeRupees('Free delivery threshold'),
  cod_limit: wholeRupees('COD limit'),
})

async function loadSettings() {
  const [rows] = await pool.query('SELECT * FROM settings WHERE id = 1')
  return rows[0]
}

router.get('/', async (req, res) => {
  res.json(toSettings(await loadSettings()))
})

router.put('/', requireAdmin, async (req, res) => {
  const data = settingsSchema.parse(req.body)
  await pool.query(
    `UPDATE settings SET shop_name=?, phone=?, email=?, address=?, gstin=?,
       delivery_charge=?, free_delivery_above=?, cod_limit=? WHERE id = 1`,
    [
      data.shop_name,
      data.phone,
      data.email,
      data.address,
      data.gstin,
      data.delivery_charge,
      data.free_delivery_above,
      data.cod_limit,
    ]
  )
  res.json(toSettings(await loadSettings()))
})

export default router
