import 'dotenv/config'
// All settings come from environment variables (see .env.example).
const env = process.env

export const config = {
  port: Number(env.PORT || 4000),
  corsOrigin: env.CORS_ORIGIN || 'http://localhost:5173',
  frontendUrl: env.FRONTEND_URL || 'http://localhost:5173',
  uploadDir: env.UPLOAD_DIR || 'uploads',
  jwtSecret: env.JWT_SECRET || '',
  db: {
    host: env.DB_HOST || '127.0.0.1',
    port: Number(env.DB_PORT || 3306),
    user: env.DB_USER || 'spoket',
    password: env.DB_PASSWORD || '',
    database: env.DB_NAME || 'spoket',
  },
  razorpay: {
    keyId: env.RAZORPAY_KEY_ID || '',
    keySecret: env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: env.RAZORPAY_WEBHOOK_SECRET || '',
    mock: env.RAZORPAY_MOCK === 'true',
  },
  email: {
    resendApiKey: env.RESEND_API_KEY || '',
    from: env.RESEND_FROM_EMAIL || 'Spoket Sports <onboarding@resend.dev>',
  },
}
