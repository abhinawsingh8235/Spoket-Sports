import { Router } from 'express'
import bcrypt from 'bcryptjs'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import { pool } from '../db.js'
import { HttpError } from '../errors.js'
import { signAdminToken } from '../middleware/auth.js'

const router = Router()

// Slows down password guessing: 10 tries per 15 minutes per IP.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
})

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Enter your email and password.'),
  password: z.string().min(1, 'Enter your email and password.'),
})

// Used when the email is unknown, so the response takes the same time either way.
const DUMMY_HASH = '$2a$10$CwTycUXWue0Thq9StjUM0uJ8.6rGJbsaZbz0N6Jc3jK2V9x0mSNy2'

router.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = loginSchema.parse(req.body)
  const [rows] = await pool.query('SELECT id, password_hash FROM admins WHERE email = ?', [
    email.toLowerCase(),
  ])
  const admin = rows[0]
  const ok = await bcrypt.compare(password, admin ? admin.password_hash : DUMMY_HASH)
  if (!admin || !ok) {
    throw new HttpError(401, 'Email or password is wrong')
  }
  res.json({ token: signAdminToken(admin.id) })
})

export default router
