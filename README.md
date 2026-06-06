# Farmfura

Fresh vegetable delivery app — buyer storefront with phone OTP login, multilingual UI (English, Kannada, Hindi), cart, checkout, and live delivery tracking.

Built from the original `farmfura_code.txt` prototype as a full-stack app:

- **Frontend**: React + Vite + Tailwind CSS (`frontend/`)
- **Backend**: Node.js + Express REST API (`backend/`)

## Quick start

### 1. Backend (port 3001)

```bash
cd backend
npm install
npm run dev
```

### 2. Frontend (port 5173)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

### 3. Admin panel

After starting the backend, open:

```bash
http://localhost:3001/admin
```

Admin login:
- Enter the registered 10-digit admin mobile number
- Verify with the generated 6-digit OTP
- Until an SMS provider is configured, the OTP appears in the backend console

Open the admin panel to manage buyer-facing product prices and dispatch customer orders.

## Admin pricing

Products are **not visible** to buyers until the admin sets a price for them.

1. Open admin panel at `http://localhost:3001/admin`
2. Log in using the registered admin mobile number and 6-digit OTP
3. Go to **"Price"** tab
4. Search for vegetables and set daily buyer prices
5. Products will immediately appear in the buyer app with the set prices

## API overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/send-otp` | No | Generate an OTP |
| POST | `/api/auth/verify-otp` | No | Login, returns JWT |
| GET | `/api/products` | No | List products (`?category=&search=`) |
| GET | `/api/products/categories` | No | Category filters |
| GET | `/api/me` | Yes | Current user profile |
| GET/POST | `/api/addresses` | Yes | Saved addresses |
| GET/POST | `/api/orders` | Yes | Order history / place order |

Data is persisted in `backend/data/db.json`.

## Features (from prototype)

- Product catalog with categories and search (including voice search in supported browsers)
- Cart with kg/bundle/piece quantity rules
- Checkout: addresses, GPS pin, delivery slots, COD/UPI/card
- Order placement routed directly to the admin
- Profile and order history

## Production notes

- Set `JWT_SECRET` environment variable on the backend
- Set `ADMIN_PHONE_HASH` and `ADMIN_PHONE_PEPPER` in production
- Connect generated buyer and admin OTPs to an SMS provider in the authentication routes
- Use PostgreSQL or MongoDB instead of `db.json` for scale
