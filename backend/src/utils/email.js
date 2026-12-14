import { Resend } from 'resend'
import { config } from '../config.js'

export async function sendPasswordResetEmail({ to, resetUrl }) {
  if (!config.email.resendApiKey) {
    throw new Error('Resend API key is not configured.')
  }

  const resend = new Resend(config.email.resendApiKey)

  const { data, error } = await resend.emails.send({
    from: config.email.from,
    to,
    subject: 'Reset your Spoket Sports owner password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
        <h2>Password Reset</h2>
        <p>We received a request to reset your Spoket Sports owner password.</p>
        <p>Click the button below to create a new password:</p>
        <p>
          <a href="${resetUrl}"
             style="background: #111827; color: white; padding: 12px 20px;
                    text-decoration: none; border-radius: 6px;">
            Reset Password
          </a>
        </p>
        <p>This link expires in 15 minutes.</p>
        <p>If you did not request this, you can ignore this email.</p>
      </div>
    `,
  })

  if (error) {
    throw new Error(`Failed to send password reset email: ${error.message}`)
  }

  return data
}
