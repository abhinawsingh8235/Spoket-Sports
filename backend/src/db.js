import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'
import { config } from './config.js'

const localAuthOptions =
  process.env.NODE_ENV === 'production'
    ? {}
    : { allowPublicKeyRetrieval: true }

export const pool = mysql.createPool({
  ...config.db,
  ...localAuthOptions,
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true,
})

// Creates all tables. Safe to run again.
export async function runSchema() {
  const here = path.dirname(fileURLToPath(import.meta.url))
  const sql = await fs.readFile(path.join(here, '..', 'sql', 'schema.sql'), 'utf8')

  const conn = await mysql.createConnection({
    ...config.db,
    ...localAuthOptions,
    multipleStatements: true,
  })

  try {
    await conn.query(sql)
  } finally {
    await conn.end()
  }
}
