import 'dotenv/config'
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import bcrypt from 'bcryptjs'

// Test settings are set before any app module loads.
process.env.DB_NAME = process.env.TEST_DB_NAME || 'spoket_test'
process.env.DB_USER = process.env.DB_USER || 'spoket'
process.env.DB_PASSWORD = process.env.DB_PASSWORD || 'spoket_dev_pw'
process.env.JWT_SECRET = 'test_jwt_secret_that_is_long_enough_123456'
process.env.RAZORPAY_MOCK = 'true'
process.env.RAZORPAY_KEY_SECRET = 'test_key_secret'
process.env.RAZORPAY_WEBHOOK_SECRET = 'test_webhook_secret'
process.env.UPLOAD_DIR = 'test-uploads'

const ADMIN_EMAIL = 'owner@spoket.test'
const ADMIN_PASSWORD = 'spoket123'
const PHOTO = path.resolve('..', 'frontend', 'src', 'assets', 'products', 'mizu.jpg')

let base, server, pool, app, token
const products = {}

async function api(method, route, { json, form, auth = true } = {}) {
  const headers = {}
  if (auth && token) headers.authorization = `Bearer ${token}`
  let body
  if (json !== undefined) {
    headers['content-type'] = 'application/json'
    body = typeof json === 'string' ? json : JSON.stringify(json)
  }
  if (form) body = form
  const res = await fetch(base + route, { method, headers, body })
  const text = await res.text()
  let data
  try {
    data = JSON.parse(text)
  } catch {
    data = text
  }
  return { status: res.status, body: data }
}

async function productForm(overrides = {}, withPhoto = true) {
  const f = new FormData()
  const values = {
    name: 'TEST PADDLE', brand: 'TANSO', category: 'Paddles', price: '2999',
    discount_price: '1300', stock: '10', description: 'Test paddle',
    specs: JSON.stringify({ weight: '220 g' }), is_active: 'true', ...overrides,
  }
  for (const [k, v] of Object.entries(values)) f.append(k, v)
  if (withPhoto) f.append('images', new Blob([await fs.readFile(PHOTO)], { type: 'image/jpeg' }), 'mizu.jpg')
  return f
}

function sign(orderId, paymentId) {
  return crypto.createHmac('sha256', 'test_key_secret').update(`${orderId}|${paymentId}`).digest('hex')
}

before(async () => {
  const db = await import('../src/db.js')
  pool = db.pool
  await db.runSchema()
  const conn = await pool.getConnection()
  await conn.query('SET FOREIGN_KEY_CHECKS = 0')
  for (const t of ['order_items', 'orders', 'product_images', 'products', 'enquiries', 'admins', 'settings']) {
    await conn.query(`TRUNCATE TABLE ${t}`)
  }
  await conn.query('SET FOREIGN_KEY_CHECKS = 1')
  conn.release()

  await pool.query('INSERT INTO admins (email, password_hash) VALUES (?, ?)', [
    ADMIN_EMAIL, await bcrypt.hash(ADMIN_PASSWORD, 4),
  ])
  await pool.query(
    `INSERT INTO settings (id, shop_name, phone, email, address, gstin, delivery_charge, free_delivery_above, cod_limit)
     VALUES (1, 'SPOKET SPORTS', '79842 71855', 'spoketsports@gmail.com', 'Shop no. TF-416, Vesu, Surat 395007', '24CBXPB5344L1Z9', 60, 1000, 5000)`
  )

  app = (await import('../src/app.js')).default
  server = app.listen(0)
  base = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  server?.close()
  await pool?.end()
  await fs.rm('test-uploads', { recursive: true, force: true })
})

test('health and login', async () => {
  assert.deepEqual((await api('GET', '/api/health', { auth: false })).body, { ok: true })

  const wrong = await api('POST', '/api/auth/login', { auth: false, json: { email: ADMIN_EMAIL, password: 'nope' } })
  assert.equal(wrong.status, 401)
  assert.equal(wrong.body.error, 'Email or password is wrong')

  const right = await api('POST', '/api/auth/login', { auth: false, json: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } })
  assert.equal(right.status, 200)
  assert.ok(right.body.token)
  token = right.body.token
})

test('owner routes refuse callers without a token', async () => {
  const r = await api('POST', '/api/products', { auth: false, form: await productForm() })
  assert.equal(r.status, 401)
  assert.equal((await api('GET', '/api/orders', { auth: false })).status, 401)
  assert.equal((await api('PUT', '/api/settings', { auth: false, json: {} })).status, 401)
})

test('owner adds products with photos; photo is resized to WebP', async () => {
  const created = await api('POST', '/api/products', { form: await productForm() })
  assert.equal(created.status, 201)
  assert.equal(created.body.discount_price, 1300)
  assert.equal(created.body.specs.weight, '220 g')
  const url = created.body.images[0].url
  assert.match(url, /^\/uploads\/products\/.+\.webp$/)
  await fs.access(path.join('test-uploads', url.slice('/uploads/'.length)))
  products.paddle = created.body.id

  const cheap = await api('POST', '/api/products', {
    form: await productForm({ name: 'SHUTTLE', category: 'Accessories', price: '500', discount_price: '', stock: '5' }),
  })
  assert.equal(cheap.status, 201)
  assert.equal(cheap.body.discount_price, null)
  products.cheap = cheap.body.id

  const hidden = await api('POST', '/api/products', { form: await productForm({ name: 'HIDDEN BALL', category: 'Balls', price: '300', discount_price: '', stock: '4', is_active: 'false' }) })
  products.hidden = hidden.body.id
})

test('product form validation', async () => {
  const badDiscount = await api('POST', '/api/products', { form: await productForm({ discount_price: '5000' }) })
  assert.equal(badDiscount.status, 400)
  assert.equal(badDiscount.body.error, 'Discount price must be lower than the price.')

  const noPhoto = await api('POST', '/api/products', { form: await productForm({}, false) })
  assert.equal(noPhoto.status, 400)
  assert.equal(noPhoto.body.error, 'Add a product photo.')

  const f = await productForm()
  f.set('images', new Blob(['hello'], { type: 'text/plain' }), 'notes.txt')
  const wrongType = await api('POST', '/api/products', { form: f })
  assert.equal(wrongType.status, 400)
  assert.equal(wrongType.body.error, 'Use a JPG, PNG, or WebP photo.')
})

test('shop list shows only active products; owner sees all', async () => {
  const shop = await api('GET', '/api/products', { auth: false })
  const names = shop.body.items.map((p) => p.name)
  assert.ok(names.includes('TEST PADDLE'))
  assert.ok(!names.includes('HIDDEN BALL'))

  const owner = await api('GET', '/api/products?include=all')
  assert.ok(owner.body.items.some((p) => p.name === 'HIDDEN BALL'))

  const search = await api('GET', '/api/products?q=paddle', { auth: false })
  assert.equal(search.body.items[0].name, 'TEST PADDLE')

  const sorted = await api('GET', '/api/products?sort=price_asc', { auth: false })
  assert.equal(sorted.body.items[0].name, 'SHUTTLE')
})

test('owner edits a product; old photo is replaced', async () => {
  const before = await api('GET', `/api/products/${products.paddle}`, { auth: false })
  const oldUrl = before.body.images[0].url

  const noNewPhoto = await api('PUT', `/api/products/${products.cheap}`, {
    form: await productForm({ name: 'SHUTTLE', category: 'Accessories', price: '500', discount_price: '', stock: '9' }, false),
  })
  assert.equal(noNewPhoto.status, 200)
  assert.equal(noNewPhoto.body.stock, 9)

  const withNewPhoto = await api('PUT', `/api/products/${products.paddle}`, {
    form: await productForm({ stock: '7' }),
  })
  assert.equal(withNewPhoto.status, 200)
  assert.equal(withNewPhoto.body.stock, 7)
  assert.notEqual(withNewPhoto.body.images[0].url, oldUrl)
  await assert.rejects(fs.access(path.join('test-uploads', oldUrl.slice('/uploads/'.length))))
})

let codOrderNo, onlineOrderId, onlineOrderNo

test('COD order: prices come from the server, not the browser', async () => {
  const order = await api('POST', '/api/orders', {
    auth: false,
    json: {
      customer: { name: 'Ravi', phone: '9999999999', address: '12 Main Road, Vesu', pincode: '395007' },
      items: [{ product_id: products.paddle, qty: 2, price: 1 }],
      payment_method: 'cod',
    },
  })
  assert.equal(order.status, 201)
  assert.equal(order.body.total, 2600)
  assert.equal(order.body.payment_status, 'cash_on_delivery')
  assert.match(order.body.order_no, /^SPT-\d{6}-\d{4}$/)
  codOrderNo = order.body.order_no

  const after = await api('GET', `/api/products/${products.paddle}`, { auth: false })
  assert.equal(after.body.stock, 5)
})

test('delivery charge applies below the free threshold', async () => {
  const order = await api('POST', '/api/orders', {
    auth: false,
    json: {
      customer: { name: 'Asha', phone: '9888888888', address: '4 Lake Road, Surat', pincode: '395007' },
      items: [{ product_id: products.cheap, qty: 1 }],
      payment_method: 'cod',
    },
  })
  assert.equal(order.status, 201)
  assert.equal(order.body.total, 560)
})

test('same product twice in the cart is merged into one line', async () => {
  const order = await api('POST', '/api/orders', {
    auth: false,
    json: {
      customer: { name: 'Mehul', phone: '9777777777', address: '8 Ring Road, Surat', pincode: '395007' },
      items: [{ product_id: products.cheap, qty: 1 }, { product_id: products.cheap, qty: 2 }],
      payment_method: 'cod',
    },
  })
  assert.equal(order.status, 201)
  // 3 x ₹500 = ₹1500, which is above the ₹1000 free-delivery threshold
  assert.equal(order.body.total, 1500)
})

test('stock is checked and reported clearly', async () => {
  const order = await api('POST', '/api/orders', {
    auth: false,
    json: {
      customer: { name: 'Ravi', phone: '9999999999', address: '12 Main Road, Vesu', pincode: '395007' },
      items: [{ product_id: products.paddle, qty: 9 }],
      payment_method: 'cod',
    },
  })
  assert.equal(order.status, 409)
  assert.equal(order.body.error, 'Only 5 left of TEST PADDLE.')
})

test('hidden products cannot be ordered', async () => {
  const order = await api('POST', '/api/orders', {
    auth: false,
    json: {
      customer: { name: 'Ravi', phone: '9999999999', address: '12 Main Road, Vesu', pincode: '395007' },
      items: [{ product_id: products.hidden, qty: 1 }],
      payment_method: 'cod',
    },
  })
  assert.equal(order.status, 400)
})

test('COD is refused above the owner limit', async () => {
  const put = await api('PUT', '/api/settings', {
    json: {
      shop_name: 'SPOKET SPORTS', phone: '79842 71855', email: 'spoketsports@gmail.com',
      address: 'Shop no. TF-416, Vesu, Surat 395007', gstin: '24CBXPB5344L1Z9',
      delivery_charge: 60, free_delivery_above: 1000, cod_limit: 1000,
    },
  })
  assert.equal(put.status, 200)
  assert.equal(put.body.cod_limit, 1000)

  const order = await api('POST', '/api/orders', {
    auth: false,
    json: {
      customer: { name: 'Ravi', phone: '9999999999', address: '12 Main Road, Vesu', pincode: '395007' },
      items: [{ product_id: products.paddle, qty: 1 }],
      payment_method: 'cod',
    },
  })
  assert.equal(order.status, 400)
  assert.equal(order.body.error, 'Cash on delivery is not available for this order amount.')

  await api('PUT', '/api/settings', {
    json: {
      shop_name: 'SPOKET SPORTS', phone: '79842 71855', email: 'spoketsports@gmail.com',
      address: 'Shop no. TF-416, Vesu, Surat 395007', gstin: '24CBXPB5344L1Z9',
      delivery_charge: 60, free_delivery_above: 1000, cod_limit: 5000,
    },
  })
})

test('settings: public read, owner write, validation', async () => {
  const read = await api('GET', '/api/settings', { auth: false })
  assert.equal(read.body.delivery_charge, 60)

  const bad = await api('PUT', '/api/settings', { json: { shop_name: '', phone: '1', email: 'x', address: 'ab', delivery_charge: -1, free_delivery_above: 0, cod_limit: 0 } })
  assert.equal(bad.status, 400)
})

test('online order: Razorpay order created; wrong signature refused; right one marks paid', async () => {
  const order = await api('POST', '/api/orders', {
    auth: false,
    json: {
      customer: { name: 'Priya', phone: '9666666666', address: '3 Park Road, Surat', pincode: '395007' },
      items: [{ product_id: products.paddle, qty: 1 }],
      payment_method: 'online',
    },
  })
  assert.equal(order.status, 201)
  assert.equal(order.body.payment_status, 'pending')
  assert.match(order.body.razorpay.razorpay_order_id, /^order_mock_/)
  assert.equal(order.body.razorpay.amount, 130000)
  onlineOrderNo = order.body.order_no
  onlineOrderId = order.body.razorpay.razorpay_order_id

  const badSig = await api('POST', '/api/payments/verify', {
    auth: false,
    json: { order_no: onlineOrderNo, razorpay_payment_id: 'pay_1', razorpay_order_id: onlineOrderId, razorpay_signature: 'wrong' },
  })
  assert.equal(badSig.status, 400)
  assert.equal(badSig.body.error, 'Payment could not be verified.')

  const goodSig = await api('POST', '/api/payments/verify', {
    auth: false,
    json: { order_no: onlineOrderNo, razorpay_payment_id: 'pay_1', razorpay_order_id: onlineOrderId, razorpay_signature: sign(onlineOrderId, 'pay_1') },
  })
  assert.equal(goodSig.status, 200)
  assert.equal(goodSig.body.payment_status, 'paid')
})

test('track order needs both order number and phone', async () => {
  const ok = await api('GET', `/api/orders/track?no=${codOrderNo}&phone=9999999999`, { auth: false })
  assert.equal(ok.status, 200)
  assert.equal(ok.body.payment_status, 'cash_on_delivery')
  assert.equal(ok.body.items[0].qty, 2)

  const wrongPhone = await api('GET', `/api/orders/track?no=${codOrderNo}&phone=9000000000`, { auth: false })
  assert.equal(wrongPhone.status, 404)
})

test('webhook: valid signature marks paid; invalid is refused', async () => {
  const order = await api('POST', '/api/orders', {
    auth: false,
    json: {
      customer: { name: 'Kiran', phone: '9555555555', address: '9 Hill Road, Surat', pincode: '395007' },
      items: [{ product_id: products.cheap, qty: 1 }],
      payment_method: 'online',
    },
  })
  const rzOrderId = order.body.razorpay.razorpay_order_id
  const payload = JSON.stringify({
  event: 'payment.captured',
  payload: {
      payment: {
        entity: {
          id: 'pay_hook_1',
          order_id: rzOrderId,
          amount: order.body.razorpay.amount,
          currency: order.body.razorpay.currency,
        },
      },
    },
  })

  const good = crypto.createHmac('sha256', 'test_webhook_secret').update(payload).digest('hex')
  const eventId = `evt_test_${crypto.randomUUID()}`
  const ok = await api('POST', '/api/payments/webhook', {
    auth: false, json: payload, form: null,
  })
  assert.equal(ok.status, 400) // no signature header sent yet

  const res = await fetch(base + '/api/payments/webhook', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-razorpay-signature': good,
      'x-razorpay-event-id': eventId,
    },
    body: payload,
  })
  assert.equal(res.status, 200)

  console.log('Webhook response:', await res.clone().json())

  const track = await api('GET', `/api/orders/track?no=${order.body.order_no}&phone=9555555555`, { auth: false })
  assert.equal(track.body.payment_status, 'paid')

  const forged = await fetch(base + '/api/payments/webhook', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-razorpay-signature': 'forged',
      'x-razorpay-event-id': 'evt_test_002',
    },
    body: payload,
  })
  assert.equal(forged.status, 400)


  // Sending the same event again should not process it twice.
  const duplicate = await fetch(base + '/api/payments/webhook', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-razorpay-signature': good,
      'x-razorpay-event-id': eventId,
    },
    body: payload,
  })

  assert.equal(duplicate.status, 200)
  const duplicateBody = await duplicate.json()
  assert.equal(duplicateBody.duplicate, true)

  })

test('owner lists orders and changes status', async () => {
  const list = await api('GET', '/api/orders?status=placed')
  assert.equal(list.status, 200)
  assert.ok(list.body.items.length >= 1)
  const first = list.body.items[0]
  assert.ok(first.items.length >= 1)
  assert.match(first.address, /Pincode: \d{6}$/)

  const bad = await api('PATCH', `/api/orders/${first.id}`, { json: { status: 'lost' } })
  assert.equal(bad.status, 400)

  // Statuses move one step at a time.
  const confirmed = await api('PATCH', `/api/orders/${first.id}`, { json: { status: 'confirmed' } })
  assert.equal(confirmed.status, 200)
  assert.equal(confirmed.body.status, 'confirmed')

  const shipped = await api('PATCH', `/api/orders/${first.id}`, { json: { status: 'shipped' } })
  assert.equal(shipped.status, 200)
  assert.equal(shipped.body.status, 'shipped')

  // Going back to an earlier status is refused.
  const back = await api('PATCH', `/api/orders/${first.id}`, { json: { status: 'confirmed' } })
  assert.equal(back.status, 409)
})

test('enquiries: anyone can send; owner reads and marks done', async () => {
  const sent = await api('POST', '/api/enquiries', {
    auth: false, json: { name: 'Sam', phone: '9444444444', message: 'Do you have size 2 paddles?' },
  })
  assert.equal(sent.status, 201)
  assert.deepEqual(sent.body, { ok: true })

  const invalid = await api('POST', '/api/enquiries', { auth: false, json: { name: 'Sam', phone: '12', message: 'hi' } })
  assert.equal(invalid.status, 400)

  const list = await api('GET', '/api/enquiries')
  const item = list.body.items.find((e) => e.name === 'Sam')
  assert.equal(item.is_done, false)

  const done = await api('PATCH', `/api/enquiries/${item.id}`, { json: { is_done: true } })
  assert.equal(done.status, 200)
  assert.equal(done.body.is_done, true)
})

test('deleting a product removes it and its photo', async () => {
  const before = await api('GET', `/api/products/${products.hidden}`)
  const url = before.body.images[0].url
  const del = await api('DELETE', `/api/products/${products.hidden}`)
  assert.equal(del.status, 200)
  assert.equal((await api('GET', `/api/products/${products.hidden}`)).status, 404)
  await assert.rejects(fs.access(path.join('test-uploads', url.slice('/uploads/'.length))))
})

// ---- Phase 2: order status, cash collection and cancellation rules ----

const CUSTOMER = { name: 'Test Buyer', phone: '9000000001', address: '12 Test Street, Surat', pincode: '395007' }

async function newProduct(stock) {
  const r = await api('POST', '/api/products', {
    form: await productForm({ name: 'CANCEL TEST BALL', category: 'Balls', price: '400', discount_price: '', stock }),
  })
  return r.body.id
}

async function stockOf(id) {
  return (await api('GET', `/api/products/${id}`)).body.stock
}

async function placeOrder(productId, qty, paymentMethod) {
  return api('POST', '/api/orders', {
    auth: false,
    json: { customer: CUSTOMER, items: [{ product_id: productId, qty }], payment_method: paymentMethod },
  })
}

async function ownerOrder(orderNo) {
  const list = await api('GET', '/api/orders')
  return list.body.items.find((o) => o.order_no === orderNo)
}

function setStatus(id, status) {
  return api('PATCH', `/api/orders/${id}/status`, { json: { status } })
}

function cancelOrder(id) {
  return api('POST', `/api/orders/${id}/cancel`)
}

async function payOnline(placed, paymentId) {
  const rz = placed.body.razorpay
  return api('POST', '/api/payments/verify', {
    auth: false,
    json: {
      order_no: placed.body.order_no,
      razorpay_payment_id: paymentId,
      razorpay_order_id: rz.razorpay_order_id,
      razorpay_signature: sign(rz.razorpay_order_id, paymentId),
    },
  })
}

test('cancelling a COD order returns its stock', async () => {
  const id = await newProduct('10')
  const placed = await placeOrder(id, 2, 'cod')
  assert.equal(placed.status, 201)
  assert.equal(await stockOf(id), 8)

  const order = await ownerOrder(placed.body.order_no)
  const cancelled = await cancelOrder(order.id)
  assert.equal(cancelled.status, 200)
  assert.equal(cancelled.body.status, 'cancelled')
  assert.equal(await stockOf(id), 10)

  // Cancelling twice is refused, and stock is not returned twice.
  assert.equal((await cancelOrder(order.id)).status, 409)
  assert.equal(await stockOf(id), 10)
})

test('a shipped order cannot be cancelled', async () => {
  const id = await newProduct('5')
  const placed = await placeOrder(id, 1, 'cod')
  const order = await ownerOrder(placed.body.order_no)
  assert.equal((await setStatus(order.id, 'confirmed')).status, 200)
  assert.equal((await setStatus(order.id, 'shipped')).status, 200)

  assert.equal((await cancelOrder(order.id)).status, 409)
  assert.equal(await stockOf(id), 4)
})

test('cancelling a paid online order refunds it in full', async () => {
  const id = await newProduct('6')
  const placed = await placeOrder(id, 1, 'online')
  assert.equal(placed.status, 201)
  assert.equal((await payOnline(placed, 'pay_cancel_test_1')).status, 200)

  const order = await ownerOrder(placed.body.order_no)
  const r = await cancelOrder(order.id)
  assert.equal(r.status, 200)
  assert.equal(r.body.status, 'cancelled')
  assert.equal(r.body.payment_status, 'paid')
  assert.equal(r.body.refund_status, 'initiated')
  assert.equal(r.body.refund_amount, order.total)
  assert.match(r.body.refund_id, /^rfnd_mock_/)
  assert.equal(await stockOf(id), 6)
})

test('cancelling an unpaid online order expires it, so stock is not returned twice', async () => {
  const id = await newProduct('6')
  const placed = await placeOrder(id, 2, 'online')
  const order = await ownerOrder(placed.body.order_no)

  const r = await cancelOrder(order.id)
  assert.equal(r.status, 200)
  assert.equal(r.body.status, 'cancelled')
  assert.equal(r.body.payment_status, 'expired')
  assert.equal(r.body.refund_status, 'none')
  assert.equal(await stockOf(id), 6)
})

test('an expired order cannot be cancelled or moved forward', async () => {
  const id = await newProduct('6')
  const placed = await placeOrder(id, 1, 'online')
  await pool.query('UPDATE orders SET expires_at = NOW() - INTERVAL 1 MINUTE WHERE order_no = ?', [
    placed.body.order_no,
  ])
  const { expireUnpaidOrders } = await import('../src/services/expiry.js')
  assert.ok((await expireUnpaidOrders()) >= 1)

  const order = await ownerOrder(placed.body.order_no)
  assert.equal(order.payment_status, 'expired')
  assert.equal((await cancelOrder(order.id)).status, 409)
  assert.equal((await setStatus(order.id, 'confirmed')).status, 409)
  assert.equal(await stockOf(id), 6)
})

test('cash on delivery: collection is recorded, and delivery waits for it', async () => {
  const id = await newProduct('5')

  // An unpaid online order cannot be confirmed, and its payment cannot be marked by hand.
  const online = await placeOrder(id, 1, 'online')
  const onlineOrder = await ownerOrder(online.body.order_no)
  assert.equal((await setStatus(onlineOrder.id, 'confirmed')).status, 409)
  assert.equal(
    (await api('PATCH', `/api/orders/${onlineOrder.id}/payment`, { json: { payment_status: 'paid' } })).status,
    409
  )

  const placed = await placeOrder(id, 1, 'cod')
  const order = await ownerOrder(placed.body.order_no)
  assert.equal((await setStatus(order.id, 'confirmed')).status, 200)
  assert.equal((await setStatus(order.id, 'shipped')).status, 200)
  assert.equal((await setStatus(order.id, 'delivered')).status, 409)

  const collected = await api('PATCH', `/api/orders/${order.id}/payment`, { json: { payment_status: 'paid' } })
  assert.equal(collected.status, 200)
  assert.equal(collected.body.payment_status, 'paid')
  assert.equal(
    (await api('PATCH', `/api/orders/${order.id}/payment`, { json: { payment_status: 'paid' } })).status,
    409
  )

  const delivered = await setStatus(order.id, 'delivered')
  assert.equal(delivered.status, 200)
  assert.equal(delivered.body.status, 'delivered')
})