# Farmfura

Fresh vegetable delivery app with buyer storefront, Firebase-ready phone OTP login, multilingual UI, cart, checkout, MongoDB-ready backend models, admin pricing, admin order status management, Excel export, and live-location address capture.

## ⚡ Quick Start

### Development Mode

```bash
# Install dependencies
npm run install:all

# Terminal 1: Start Backend
npm run dev:backend

# Terminal 2: Start Frontend
npm run dev:frontend
```

Access:
- Frontend: http://localhost:5173
- Admin: http://localhost:3001/admin
- API: http://localhost:3001/api

---

## 📋 Project Layout

```text
Farmfura_NEW/
  .env                        # Local environment config
  .env.example                # Environment template
  setup.js                    # Setup helper script
  DEPLOYMENT_GUIDE.md         # Full deployment guide
  API_DOCUMENTATION.md        # API reference
  package.json                # Root deploy scripts
  Procfile                    # Server host start command
  frontend/                   # React + Vite buyer app
  backend/                    # Express API + admin panel
```

In production, one Express server serves:
- Buyer app: `/`
- Admin panel: `/admin`
- API: `/api/...`

---

## 🛠️ Setup MongoDB & Firebase

### Option 1: Quick Setup (Recommended)

```bash
# Run interactive setup
node setup.js
```

### Option 2: Manual Setup

See **DEPLOYMENT_GUIDE.md** for step-by-step instructions:
1. [MongoDB Atlas Setup](DEPLOYMENT_GUIDE.md#mongodb-atlas-setup)
2. [Firebase Admin SDK Setup](DEPLOYMENT_GUIDE.md#firebase-admin-sdk-setup)
3. [Local Development Setup](DEPLOYMENT_GUIDE.md#local-development-setup)

---

## 🚀 Deploy to Production

### Supported Platforms
- ✅ **Render.com** (recommended)
- ✅ **Railway.app**
- ✅ **Heroku**
- ✅ **Own VPS (Ubuntu)**

Full deployment guide: [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md#production-deployment)

### Quick Deploy (Render)

1. Push to GitHub
2. Connect repository to Render
3. Set environment variables (see `.env.example`)
4. Deploy (auto-deploys on push)

Environment variables needed:
```
JWT_SECRET=<long-random-string>
ADMIN_PHONE_PEPPER=<secret>
ADMIN_PHONE_HASH=<hash>
MONGO_URI=<mongodb-atlas-uri>
FIREBASE_SERVICE_ACCOUNT_JSON=<json-string>
```

---

## 📊 Features

### Buyer App
- ✅ Phone OTP login (Firebase or backend)
- ✅ Product browsing with categories
- ✅ Multilingual UI (English, Kannada, Hindi)
- ✅ Shopping cart
- ✅ Address management
- ✅ Live location capture
- ✅ Order tracking
- ✅ Payment methods (COD, UPI, Card)

### Admin Panel
- ✅ Dashboard with statistics
- ✅ Product pricing management
- ✅ Order management & status updates
- ✅ **Excel export** of orders with quantities
- ✅ Custom vegetable management
- ✅ Delivery charge settings

### Backend
- ✅ Express.js API
- ✅ **MongoDB** for orders (production)
- ✅ **Firebase** OTP authentication
- ✅ JWT token-based auth
- ✅ CORS enabled
- ✅ Error handling & validation

---

## 📁 Database

### MongoDB
- Used for orders (production)
- Collections:
  - `orders` - Order documents
  - `users` - User profiles
  - `products` - Product catalog

### JSON File Storage
- Fallback when MONGO_URI not set
- Location: `backend/data/db.json`
- Good for development/MVP

---

## 📄 Excel Export

### Access Excel Export

**Admin Panel:**
1. Login to `/admin`
2. Click **Export Orders**
3. File downloads as `farmfura-orders-YYYY-MM-DD.xlsx`

**API Endpoint:**
```bash
GET /api/admin/orders/export
Authorization: Bearer <admin-token>
```

### Excel Columns
- Order ID
- Buyer Name
- Phone
- Vegetable Name
- Quantity & Unit
- Unit Price
- Line Total
- Delivery Fee
- Order Total
- Payment Method
- Status
- Delivery Date
- Order Date

---

## 🔧 API Reference

See **API_DOCUMENTATION.md** for complete API reference:
- Authentication endpoints
- Product endpoints
- Order endpoints
- Admin endpoints
- Error responses
- cURL examples

---

## 🌐 Environment Variables

### Required for Production

```env
# Server
PORT=3001
NODE_ENV=production

# Authentication
JWT_SECRET=<32-char-minimum-random-string>
ADMIN_PHONE_PEPPER=<secret>
ADMIN_PHONE_HASH=<sha256-hash>

# MongoDB
MONGO_URI=<mongodb-atlas-connection-string>
MONGO_DB_NAME=farmfura

# Firebase (Optional but recommended)
FIREBASE_SERVICE_ACCOUNT_JSON=<json-blob>
```

For detailed setup: [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)

---

## 📱 Testing

### Test OTP Flow
```bash
# Send OTP
curl -X POST http://localhost:3001/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210"}'

# Check console for OTP, then verify
curl -X POST http://localhost:3001/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210","otp":"123456"}'
```

### Test Orders
1. Login as buyer
2. Add products to cart
3. Create order
4. Check MongoDB (if enabled)
5. Export to Excel from admin panel

---

## 🐛 Troubleshooting

### MongoDB Connection Failed
- Verify connection string is correct
- Check IP is whitelisted in MongoDB Atlas
- Ensure credentials are URL-encoded

### Firebase Not Working
- Verify service account JSON is valid
- Check Firebase project exists
- Ensure OTP is enabled in Firebase

### Port Already in Use
```bash
# Kill process on port 3001
lsof -ti:3001 | xargs kill -9
```

For more help: [DEPLOYMENT_GUIDE.md#troubleshooting](DEPLOYMENT_GUIDE.md#troubleshooting)

---

## 📖 Documentation

- [**DEPLOYMENT_GUIDE.md**](DEPLOYMENT_GUIDE.md) - Complete setup & deployment
- [**API_DOCUMENTATION.md**](API_DOCUMENTATION.md) - API reference
- [**BACKEND_STRUCTURE.md**](BACKEND_STRUCTURE.md) - Backend architecture

---

## 🔒 Security Notes

1. **Change JWT_SECRET** - Generate unique secret for production
2. **Change ADMIN_PHONE_PEPPER** - Use custom pepper
3. **Use strong admin phone hash** - Run setup.js to generate
4. **HTTPS only** - Use reverse proxy (Nginx) for self-hosted
5. **MongoDB credentials** - Use read-only where possible
6. **Firebase service account** - Keep JSON file private

---

## 📞 Support & Contribution

For issues:
1. Check [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md#troubleshooting)
2. Review API documentation
3. Check backend logs in development

---

## 📄 License

Private project - All rights reserved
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
