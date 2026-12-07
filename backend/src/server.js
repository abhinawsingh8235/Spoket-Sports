import 'dotenv/config'
import app from './app.js'
import { config } from './config.js'

if (!config.jwtSecret || config.jwtSecret.length < 32) {
  console.error('JWT_SECRET must be set in .env and be at least 32 characters.')
  process.exit(1)
}

app.listen(config.port, () => {
  console.log(`SPOKET API running on http://localhost:${config.port}`)
})
