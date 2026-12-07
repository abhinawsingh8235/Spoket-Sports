// Creates the owner login, default shop settings and three sample products.
// Safe to run again: the owner password and settings are updated, and sample
// products are added only when the products table is empty.
import 'dotenv/config'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'
import { pool } from '../src/db.js'
import { saveProductPhoto } from '../src/services/images.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const photosDir = path.join(here, '..', '..', 'frontend', 'src', 'assets', 'products')

const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD || ''
if (!email || password.length < 8) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env first.')
  process.exit(1)
}

const hash = await bcrypt.hash(password, 10)
await pool.query(
  `INSERT INTO admins (email, password_hash) VALUES (?, ?)
   ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
  [email, hash]
)

await pool.query(
  `INSERT IGNORE INTO settings (id, shop_name, phone, email, address, gstin,
     delivery_charge, free_delivery_above, cod_limit)
   VALUES (1, 'SPOKET SPORTS', '79842 71855', 'spoketsports@gmail.com',
     'Shop no. TF-416, 4th floor, Lift no. 3, Green Signature Complex, Near Rebounce, Vesu, Surat 395007',
     '24CBXPB5344L1Z9', 60, 1000, 5000)`
)

const [[{ count }]] = await pool.query('SELECT COUNT(*) AS count FROM products')
if (count === 0) {
  const samples = [
    {
      name: 'MIZU', brand: 'TANSO', category: 'Paddles', price: 2999, discount_price: 1300, stock: 10,
      description: 'Power paddle with smooth surface and PP honeycomb core. Built for beginners looking for clean control and reliable power.',
      specs: { colour: 'Blue', materials: 'Fibreglass + PP honeycomb core', weight: '220 g', surface: 'Smooth', type: 'Power paddle', length: '417 mm', width: '191 mm', play_level: 'Beginner', core_thickness: '13 mm', grip_length: '140 mm', shape: 'Blast' },
      photo: 'mizu.jpg',
    },
    {
      name: 'MIZU PRO', brand: 'TANSO', category: 'Paddles', price: 2999, discount_price: 1300, stock: 8,
      description: 'Power paddle with high grit surface for added spin and precision. Beginner play level with a 13 mm PP honeycomb core.',
      specs: { colour: 'Blue', materials: 'Fibreglass + PP honeycomb core', weight: '220 g', surface: 'High grit', type: 'Power paddle', length: '417 mm', width: '191 mm', play_level: 'Beginner', core_thickness: '13 mm', grip_length: '140 mm', shape: 'Blast' },
      photo: 'mizu-pro.jpg',
    },
    {
      name: 'RAIJIN', brand: 'TANSO', category: 'Paddles', price: 2999, discount_price: 1300, stock: 3,
      description: 'Lightweight, balanced pickleball paddle featuring a wider neck, venom 13 mm core, and DuraEdge guard, made for your first big swing.',
      specs: { colour: 'Red', materials: 'Venom 13 mm core, DuraEdge guard', weight: 'Not available', surface: 'Not available', type: 'Wider neck, light weight', length: 'Not available', width: 'Not available', play_level: 'Not available', core_thickness: '13 mm', grip_length: 'Not available', shape: 'Wider neck' },
      photo: 'raijin.jpg',
    },
  ]

  for (const s of samples) {
    const buffer = await fs.readFile(path.join(photosDir, s.photo))
    const photo = await saveProductPhoto(buffer)
    const [result] = await pool.query(
      `INSERT INTO products (name, brand, category, price, discount_price, stock, description, specs, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [s.name, s.brand, s.category, s.price, s.discount_price, s.stock, s.description, JSON.stringify(s.specs)]
    )
    await pool.query(
      'INSERT INTO product_images (product_id, url, width, height, position) VALUES (?, ?, ?, ?, 0)',
      [result.insertId, photo.url, photo.width, photo.height]
    )
  }
  console.log(`Added ${samples.length} sample products.`)
}

console.log(`Owner login ready: ${email}`)
await pool.end()
