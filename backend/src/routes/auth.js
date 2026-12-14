import { Router } from 'express'
import bcrypt from 'bcryptjs'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import { pool } from '../db.js'
import { HttpError } from '../errors.js'
import { signAdminToken } from '../middleware/auth.js'
import { createHash, randomBytes } from 'node:crypto'
import { sendPasswordResetEmail } from '../utils/email.js'
import { config } from '../config.js'

const router = Router()

// Slows down password guessing: 10 tries per 15 minutes per IP.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
})

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
})

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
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


const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
})

const resetPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/i, 'Invalid or expired reset link.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
})

router.post('/forgot-password', forgotPasswordLimiter, async (req, res) => {
  const { email } = forgotPasswordSchema.parse(req.body)

  const [rows] = await pool.query(
    'SELECT id, email FROM admins WHERE email = ?',
    [email.toLowerCase()]
  )

  // Always return the same response, whether the account exists or not.
  const message =
    'If an account exists for that email, a password reset link has been sent.'

  if (!rows[0]) {
    return res.json({ message })
  }

  const admin = rows[0]
  const token = randomBytes(32).toString('hex')
  const tokenHash = createHash('sha256').update(token).digest('hex')

  await pool.query(
    `UPDATE admin_password_resets
     SET used_at = NOW()
     WHERE admin_id = ? AND used_at IS NULL`,
    [admin.id]
  )

  await pool.query(
    `INSERT INTO admin_password_resets
     (admin_id, token_hash, expires_at)
     VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE))`,
    [admin.id, tokenHash]
  )

  const resetUrl = new URL(
    '/admin/reset-password',
    config.frontendUrl
  )
  resetUrl.searchParams.set('token', token)

  try {
    await sendPasswordResetEmail({
      to: admin.email,
      resetUrl: resetUrl.toString(),
    })
  } catch (error) {
    console.error('Password reset email failed:', error.message)

    await pool.query(
      `UPDATE admin_password_resets
       SET used_at = NOW()
       WHERE token_hash = ?`,
      [tokenHash]
    )
  }

  return res.json({ message })
})

router.post('/reset-password', resetPasswordLimiter, async (req, res) => {
  const { token, password } = resetPasswordSchema.parse(req.body)

  const tokenHash = createHash('sha256').update(token).digest('hex')
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    const [rows] = await connection.query(
      `SELECT id, admin_id
       FROM admin_password_resets
       WHERE token_hash = ?
         AND used_at IS NULL
         AND expires_at > NOW()
       FOR UPDATE`,
      [tokenHash]
    )

    const reset = rows[0]

    if (!reset) {
      await connection.rollback()
      throw new HttpError(400, 'Invalid or expired reset link.')
    }

    const passwordHash = await bcrypt.hash(password, 10)

    await connection.query(
      'UPDATE admins SET password_hash = ? WHERE id = ?',
      [passwordHash, reset.admin_id]
    )

    // Mark every outstanding reset link for this admin as used.
    await connection.query(
      `UPDATE admin_password_resets
       SET used_at = NOW()
       WHERE admin_id = ? AND used_at IS NULL`,
      [reset.admin_id]
    )

    await connection.commit()

    return res.json({
      message: 'Password reset successfully. You can now log in.',
    })
  } catch (error) {
    await connection.rollback().catch(() => {})
    throw error
  } finally {
    connection.release()
  }
})


export default router
