# Farmfura - Quick Reference Guide

Fast lookup guide for common tasks and commands.

---

## 🚀 QUICK COMMANDS

### Development
```bash
# Install everything
npm run install:all

# Start all (separate terminals)
npm run dev:backend      # Terminal 1
npm run dev:frontend     # Terminal 2

# Build for production
npm run build

# Start production
npm start
```

### Setup
```bash
# Generate config
node setup.js

# Generate JWT secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate admin hash
node -e "
const c=require('crypto');
const phone='9876543210';
const pepper='your-pepper';
console.log(c.createHmac('sha256',pepper).update(phone).digest('hex'))
"
```

### Database
```bash
# MongoDB connection test
mongosh "your-connection-string"

# View all orders
db.orders.find()

# View specific order
db.orders.findOne({legacyId: '#FF1234'})

# Update order status
db.orders.updateOne({legacyId: '#FF1234'}, {$set: {status: 'Delivered'}})
```

### API Testing
```bash
# Send OTP
curl -X POST http://localhost:3001/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210"}'

# Verify OTP (check console for OTP)
curl -X POST http://localhost:3001/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210","otp":"123456"}'

# Get products
curl http://localhost:3001/api/products

# Export orders
curl -X GET http://localhost:3001/api/admin/orders/export \
  -H "Authorization: Bearer TOKEN" \
  -o orders.xlsx
```

---

## 📍 IMPORTANT PATHS

### Code Files
- **Backend main:** `backend/src/index.js`
- **Routes:** `backend/src/routes/`
- **Models:** `backend/src/models/`
- **Config:** `backend/src/config/`
- **Frontend main:** `frontend/src/main.jsx`
- **Frontend API:** `frontend/src/api.js`

### Config Files
- **.env:** `root/.env` (create from `.env.example`)
- **Package.json:** `root/package.json`, `backend/`, `frontend/`
- **Vite config:** `frontend/vite.config.js`

### Documentation
- **Setup:** `DEPLOYMENT_GUIDE.md`
- **API:** `API_DOCUMENTATION.md`
- **Checklist:** `DEPLOYMENT_CHECKLIST.md`
- **Backend:** `BACKEND_STRUCTURE.md`
- **This file:** `QUICK_REFERENCE.md`

---

## 🔑 ENVIRONMENT VARIABLES

### Must Set
```
JWT_SECRET          # Run: node setup.js
ADMIN_PHONE_PEPPER  # Run: node setup.js
ADMIN_PHONE_HASH    # Run: node setup.js
MONGO_URI           # From MongoDB Atlas
MONGO_DB_NAME       # Usually: farmfura
```

### Optional
```
PORT                 # Default: 3001
NODE_ENV             # Default: development
FIREBASE_SERVICE_ACCOUNT_JSON  # For Firebase OTP
```

---

## 🗄️ DATABASE SCHEMA

### Orders Collection
```javascript
{
  _id: ObjectId,
  legacyId: "#FF1234",        // Order ID
  buyerId: "9876543210",       // Buyer phone
  phone: "9876543210",
  customer: "John Doe",
  items: [
    {
      productId: "1",
      name: "Tomato",
      unit: "kg",
      quantity: 2.5,
      price: 45.50
    }
  ],
  subtotal: 113.75,
  deliveryFee: 15,
  total: 128.75,
  status: "Pending",           // Or: Accepted, Packed, etc.
  paymentMethod: "cod",        // Or: upi, card
  deliveryDate: "2026-06-12",
  deliverySlot: "morning",     // Or: afternoon
  address: {...},
  createdAt: Date,
  updatedAt: Date
}
```

### Users Collection (Optional)
```javascript
{
  _id: ObjectId,
  phone: "9876543210",
  name: "John Doe",
  addresses: [
    {
      id: 1,
      name: "Home",
      address: "123 Main St",
      city: "Bangalore",
      zipcode: "560001"
    }
  ],
  createdAt: Date
}
```

---

## 🔗 API ENDPOINTS SUMMARY

### Public Endpoints
```
POST   /api/auth/send-otp                    # Send OTP to buyer
POST   /api/auth/verify-otp                  # Verify buyer OTP
POST   /api/auth/firebase-login              # Firebase phone login
GET    /api/admin/delivery-charge            # Get delivery fee
```

### Buyer Endpoints (Protected)
```
GET    /api/products                         # Get products
GET    /api/products/:id                     # Get single product
GET    /api/products/categories              # Get categories
GET    /api/addresses                        # Get buyer addresses
POST   /api/addresses                        # Add address
GET    /api/orders                           # Get buyer orders
POST   /api/orders                           # Create order
PUT    /api/orders/:id                       # Update order
GET    /api/me                               # Get profile
```

### Admin Endpoints (Protected)
```
POST   /api/admin/auth/send-otp              # Send admin OTP
POST   /api/admin/auth/verify-otp            # Verify admin OTP
GET    /api/admin/summary                    # Dashboard stats
GET    /api/admin/products                   # Get all products
PUT    /api/admin/products/:id               # Set product price
GET    /api/admin/orders                     # Get pending orders
PATCH  /api/admin/orders/:id/status          # Update order status
GET    /api/admin/orders/export              # Export to Excel
DELETE /api/admin/orders/dispatched          # Clear dispatched
```

---

## 🚨 TROUBLESHOOTING QUICK FIXES

### Backend won't start
```bash
# Kill port 3001
lsof -ti:3001 | xargs kill -9

# Check logs
npm run dev
```

### MongoDB connection fails
```bash
# Test connection
mongosh "mongodb+srv://user:pass@cluster.mongodb.net/farmfura"

# Verify credentials
# Whitelist IP in MongoDB Atlas > Network Access
```

### Firebase not working
```bash
# Check service account JSON is valid
node -e "console.log(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON))"
```

### Excel export empty
```bash
# Check orders in database
db.orders.count()

# Check admin token valid
curl -H "Authorization: Bearer TOKEN" http://localhost:3001/api/admin/summary
```

### Frontend not connecting to backend
```bash
# Check API base URL
# Edit: frontend/src/api.js line 1
const API_BASE = '/api';  // Local: /api, Production: /api
```

---

## 📊 MONITORING COMMANDS

### Logs
```bash
# Backend logs
npm run dev:backend

# Frontend logs (Vite)
npm run dev:frontend

# Production logs (PM2)
pm2 logs farmfura

# Nginx logs
sudo tail -f /var/log/nginx/error.log
```

### Database Monitoring
```bash
# MongoDB Atlas
# Login > Clusters > Monitoring

# Local MongoDB stats
mongosh
> db.stats()
> db.orders.stats()
```

### Server Health
```bash
# Check API is up
curl http://localhost:3001/api/health

# Check connections
netstat -tuln | grep 3001

# Check disk space
df -h

# Check memory
free -h
```

---

## 🔐 SECURITY CHECKLIST

- [ ] `.env` file created (never commit to Git)
- [ ] Unique `JWT_SECRET` generated
- [ ] Unique `ADMIN_PHONE_PEPPER` set
- [ ] `ADMIN_PHONE_HASH` hashed correctly
- [ ] `MONGO_URI` has strong password
- [ ] Firebase credentials kept private
- [ ] HTTPS enabled on production
- [ ] CORS properly configured
- [ ] Rate limiting on OTP endpoint
- [ ] No sensitive logs in production

---

## 📱 TESTING SCENARIOS

### Scenario 1: Complete Order Flow
```
1. POST /auth/send-otp with phone
2. GET console for OTP
3. POST /auth/verify-otp with OTP
4. Save token from response
5. POST /addresses with address (using token)
6. GET /products (using token)
7. POST /orders with items (using token)
8. Check MongoDB for order
9. Login as admin
10. PATCH /orders/:id/status to "Packed"
11. GET /orders/export
12. Download Excel file
```

### Scenario 2: Admin Dashboard
```
1. POST /admin/auth/send-otp
2. GET console for OTP
3. POST /admin/auth/verify-otp
4. Get admin token
5. GET /admin/summary
6. GET /admin/products
7. PUT /admin/products/:id (set price)
8. GET /admin/orders
9. GET /admin/orders/export
```

---

## 🎯 DEPLOYMENT QUICK CHECKLIST

```bash
# 1. Build
npm run build

# 2. Create .env with:
#    PORT, NODE_ENV, JWT_SECRET, ADMIN_PHONE_*, MONGO_URI, FIREBASE_*

# 3. Option A: Render
#    Push to GitHub, connect repo, set env vars, deploy

# 4. Option B: VPS
git clone <repo>
npm install
npm run build
pm2 start npm --name farmfura -- start

# 5. Test
curl https://your-domain.com/api/health
```

---

## 💡 TIPS & TRICKS

1. **Test OTP locally:** Check backend console, don't need real SMS
2. **Use Postman:** Import API_DOCUMENTATION.md endpoints
3. **Check logs first:** Most issues visible in server logs
4. **Use Node setup.js:** Easier than manual generation
5. **Back up MongoDB:** Use MongoDB Atlas backup (automated)
6. **Monitor responses:** Keep response times < 1s
7. **Use Redis (later):** Cache products for better performance
8. **Enable HTTPS:** Use Let's Encrypt on VPS, auto on Render
9. **Set up alerts:** Get notified of errors (optional)
10. **Test Excel export:** Before going live

---

## 📚 FULL DOCUMENTATION

For complete guides, see:
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) - Full setup guide
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md) - Complete API reference
- [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) - Step-by-step checklist
- [BACKEND_STRUCTURE.md](BACKEND_STRUCTURE.md) - Code architecture
- [README.md](README.md) - Project overview
