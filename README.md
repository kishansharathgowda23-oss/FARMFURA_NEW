# Farmfura

Fresh vegetable delivery app with buyer storefront, Firebase-ready phone OTP login, multilingual UI, cart, checkout, MongoDB-ready backend models, admin pricing, admin order status management, Excel export, and live-location address capture.

## Project Layout

```text
Farmfura_NEW/
  package.json            # Root deploy scripts
  Procfile                # Server host start command
  .env.example            # Production environment template
  frontend/               # React + Vite buyer app
  backend/                # Express API + admin panel
```

In production, one Express server serves:

- Buyer app: `/`
- Admin panel: `/admin`
- API: `/api/...`

## Local Development

Install dependencies:

```bash
npm run install:all
```

Start backend:

```bash
npm run dev:backend
```

Start frontend in another terminal:

```bash
npm run dev:frontend
```

Open:

```text
http://localhost:5173
```

Admin panel during development:

```text
http://localhost:3001/admin
```

## Server Deployment

From the project root on your server:

```bash
npm install
npm run build
npm start
```

The server will run on:

```text
http://your-server-ip:3001
```

If your hosting platform provides a `PORT` environment variable, the backend uses it automatically.

## Hosting Settings

Use these settings for hosts like Render/Railway or a Node server:

```text
Build command: npm install && npm run build
Start command: npm start
```

Set environment variables:

```text
JWT_SECRET=your-long-random-secret
ADMIN_PHONE_PEPPER=your-admin-phone-pepper
ADMIN_PHONE_HASH=your-admin-phone-hash
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/farmfura
MONGO_DB_NAME=farmfura
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"your-project-id"}
```

For frontend Firebase OTP, copy `frontend/.env.example` to `frontend/.env` and fill the `VITE_FIREBASE_*` values from Firebase Console.

The admin phone number is checked by hash, not plain text. If Firebase is not configured, the app keeps using the existing backend demo OTP flow and prints OTPs in the backend server console.

## Admin Login

Admins can log in two ways:

- Open `/admin` directly.
- Or enter the registered admin mobile number in the buyer login. After OTP verification, the app redirects to `/admin`.

## Admin Pricing

Products are not visible to buyers until the admin sets a buyer-facing daily price.

1. Open `/admin`
2. Log in with the registered admin mobile number
3. Go to the **Price** tab
4. Update daily prices using the vegetable image, name, unit, and price fields

## Admin Orders

Admin can:

- View all orders
- Update status: `Pending`, `Accepted`, `Packed`, `Out For Delivery`, `Delivered`, `Cancelled`
- See dashboard cards for total orders, pending orders, products, and revenue
- Export orders to Excel from the **Orders** page

## Firebase + MongoDB MVP Setup

Firebase handles phone OTP identity:

1. Create a Firebase project
2. Enable Authentication > Phone provider
3. Add the web app config to `frontend/.env`
4. Add Firebase Admin service account JSON to `FIREBASE_SERVICE_ACCOUNT_JSON`

MongoDB handles long-term startup data:

1. Create a MongoDB Atlas cluster
2. Create a database user
3. Allow your server IP in Network Access
4. Set `MONGO_URI`

The repo includes Mongoose models for:

- `users`
- `products`
- `orders`

## Data

Development data is stored in:

```text
backend/data/db.json
```

For serious production use, move data storage to PostgreSQL or MongoDB and connect OTP delivery to an SMS provider.
