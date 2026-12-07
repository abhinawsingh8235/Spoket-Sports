import path from 'node:path'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { config } from './config.js'
import { HttpError, errorHandler } from './errors.js'
import authRoutes from './routes/auth.js'
import productRoutes from './routes/products.js'
import orderRoutes from './routes/orders.js'
import paymentRoutes from './routes/payments.js'
import enquiryRoutes from './routes/enquiries.js'
import settingsRoutes from './routes/settings.js'

const app = express()
app.disable('x-powered-by')

app.use(
  helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })
)
app.use(cors({ origin: config.corsOrigin }))

// Product photos. The frontend shows them with <img src="/uploads/...">.
app.use(
  '/uploads',
  express.static(path.resolve(config.uploadDir), { maxAge: '30d', immutable: true })
)

// Razorpay webhook needs the raw body to check its signature.
// This must come before express.json().
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }))
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (req, res) => res.json({ ok: true }))

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/enquiries', enquiryRoutes)
app.use('/api/settings', settingsRoutes)

app.use((req, res, next) => next(new HttpError(404, 'Not found')))
app.use(errorHandler)

export default app
