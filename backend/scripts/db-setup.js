import 'dotenv/config'
import { runSchema } from '../src/db.js'
import { pool } from '../src/db.js'

await runSchema()
console.log('Database tables are ready.')
await pool.end()
