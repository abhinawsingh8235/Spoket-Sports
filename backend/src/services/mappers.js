// Turns database rows into the JSON shapes the frontend already reads.

export function toProduct(row, images = []) {
  let specs = row.specs || {}
  if (typeof specs === 'string') {
    try {
      specs = JSON.parse(specs)
    } catch {
      specs = {}
    }
  }
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    category: row.category,
    price: row.price,
    discount_price: row.discount_price ?? null,
    stock: row.stock,
    description: row.description || '',
    specs,
    images: images.map((img) => ({ url: img.url, width: img.width, height: img.height })),
    is_active: Boolean(row.is_active),
    created_at: row.created_at,
  }
}

export function toOrder(row, items = []) {
  return {
    id: row.id,
    order_no: row.order_no,
    customer_name: row.customer_name,
    phone: row.phone,
    address: `${row.address}, Pincode: ${row.pincode}`,
    total: row.total,
    payment_method: row.payment_method,
    payment_status: row.payment_status,
    status: row.status,
    expires_at: row.expires_at ?? null,
    refund_id: row.refund_id ?? null,
    refund_status: row.refund_status,
    refund_amount: row.refund_amount ?? null,
    created_at: row.created_at,
    items: items.map((i) => ({ name: i.product_name, qty: i.qty, price: i.unit_price })),
  }
}

export function toEnquiry(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    message: row.message,
    is_done: Boolean(row.is_done),
    created_at: row.created_at,
  }
}

export function toSettings(row) {
  return {
    shop_name: row.shop_name,
    phone: row.phone,
    email: row.email,
    address: row.address,
    gstin: row.gstin,
    delivery_charge: row.delivery_charge,
    free_delivery_above: row.free_delivery_above,
    cod_limit: row.cod_limit,
  }
}