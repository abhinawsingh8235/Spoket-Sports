-- SPOKET SPORTS database schema (MySQL 8 / MariaDB 10.5+)
-- Money is in whole rupees (INT). Safe to run more than once.

CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_password_resets (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  admin_id INT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_admin_id (admin_id),

  CONSTRAINT fk_password_reset_admin
    FOREIGN KEY (admin_id)
    REFERENCES admins(id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS settings (
  id TINYINT UNSIGNED PRIMARY KEY,
  shop_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(190) NOT NULL,
  address VARCHAR(400) NOT NULL,
  gstin VARCHAR(20) NOT NULL DEFAULT '',
  delivery_charge INT UNSIGNED NOT NULL DEFAULT 60,
  free_delivery_above INT UNSIGNED NOT NULL DEFAULT 1000,
  cod_limit INT UNSIGNED NOT NULL DEFAULT 5000,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  brand VARCHAR(60) NOT NULL DEFAULT '',
  category VARCHAR(40) NOT NULL,
  price INT UNSIGNED NOT NULL,
  discount_price INT UNSIGNED NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  description TEXT NULL,
  specs JSON NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_products_shop (is_active, category)
);

CREATE TABLE IF NOT EXISTS product_images (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id INT UNSIGNED NOT NULL,
  url VARCHAR(255) NOT NULL,
  width INT UNSIGNED NOT NULL DEFAULT 1000,
  height INT UNSIGNED NOT NULL DEFAULT 1000,
  position TINYINT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT fk_images_product FOREIGN KEY (product_id)
    REFERENCES products (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS orders (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_no VARCHAR(40) NOT NULL UNIQUE,
  customer_name VARCHAR(120) NOT NULL,
  phone CHAR(10) NOT NULL,
  address VARCHAR(400) NOT NULL,
  pincode CHAR(6) NOT NULL,
  subtotal INT UNSIGNED NOT NULL,
  delivery_charge INT UNSIGNED NOT NULL,
  total INT UNSIGNED NOT NULL,
  payment_method ENUM('online', 'cod') NOT NULL,
  payment_status ENUM('pending', 'paid', 'cash_on_delivery', 'expired') NOT NULL,
  expires_at DATETIME NULL,
  status ENUM('placed', 'confirmed', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'placed',
  razorpay_order_id VARCHAR(60) NULL UNIQUE,
  razorpay_payment_id VARCHAR(60) NULL,
  refund_id VARCHAR(60) NULL,
  refund_status ENUM('none', 'initiated', 'processing', 'processed', 'failed') NOT NULL DEFAULT 'none',
  refund_amount INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_orders_track (order_no, phone),
  INDEX idx_orders_status (status),
  INDEX idx_orders_expiry (payment_status, expires_at),
  INDEX idx_orders_payment (razorpay_payment_id)
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NULL,
  product_name VARCHAR(150) NOT NULL,
  unit_price INT UNSIGNED NOT NULL,
  qty TINYINT UNSIGNED NOT NULL,
  CONSTRAINT fk_items_order FOREIGN KEY (order_id)
    REFERENCES orders (id) ON DELETE CASCADE,
  CONSTRAINT fk_items_product FOREIGN KEY (product_id)
    REFERENCES products (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS enquiries (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone CHAR(10) NOT NULL,
  message TEXT NOT NULL,
  is_done TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_enquiries_done (is_done)
);

CREATE TABLE IF NOT EXISTS razorpay_webhook_events (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  event_id VARCHAR(100) NOT NULL UNIQUE,
  event_type VARCHAR(100) NOT NULL,
  processed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);