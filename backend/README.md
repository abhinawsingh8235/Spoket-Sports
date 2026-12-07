# SPOKET Sports – Backend (Node.js + Express + MySQL)

## What it does
- Owner login (JWT, 12 hours).
- Products: add / edit / delete with photo, price, discount, stock. Photos are resized to 1000px WebP and stored in `uploads/`.
- Orders: prices, delivery and stock are checked on the server. COD is allowed only up to the owner's limit.
- Online payment through Razorpay (signature checked on the server, plus a webhook).
- Order tracking by order number + phone, enquiries, shop settings.

## One-time setup
1. Install Node.js 20 or newer and MySQL or MariaDB.
2. Create the databases (run as a MySQL admin):
   ```sql
   CREATE DATABASE spoket CHARACTER SET utf8mb4;
   CREATE DATABASE spoket_test CHARACTER SET utf8mb4;
   CREATE USER 'spoket'@'localhost' IDENTIFIED BY 'choose_a_password';
   GRANT ALL ON spoket.* TO 'spoket'@'localhost';
   GRANT ALL ON spoket_test.* TO 'spoket'@'localhost';
   ```
3. Copy `.env.example` to `.env` and fill in the values (database password, JWT secret, owner email and password, Razorpay keys).
4. Install and prepare:
   ```
   npm install
   npm run db:setup
   npm run seed
   ```

## Run
- Development (auto-restart): `npm run dev` → http://localhost:4000/api/health
- Production: `npm start`
- Tests: `npm test` (uses the `spoket_test` database and mock payments, so it never touches real data)

## Connect the frontend
In `frontend/.env.local` set:
```
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:4000/api
```

## Important before going live
- Replace `JWT_SECRET`, `ADMIN_PASSWORD`, and all Razorpay values with production values. Never commit `.env`.
- Set `RAZORPAY_MOCK=false` and use live keys only after the owner's Razorpay KYC is approved.
- Set `CORS_ORIGIN` to the live website address.
- `uploads/` must be writable and backed up.
- Known limits: unpaid online orders keep their stock reserved (no automatic release yet); there is no order cancel in the owner panel yet.
