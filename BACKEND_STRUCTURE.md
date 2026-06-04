# Backend Structure Guide

## Overview
The Farmfura backend is organized into logical modules for easy navigation and maintenance.

## Directory Organization

```
backend/src/
├── index.js                 # Main Express application entry point
├── config/                  # Configuration & Database
│   └── db.js               # Database operations (CRUD)
├── constants/              # Static data & configuration
│   └── products.js         # Product master data & constants (52 vegetables, delivery fee, demo OTP)
├── middleware/             # Express middleware
│   └── auth.js             # JWT authentication & token signing
├── routes/                 # API endpoint handlers
│   ├── index.js            # Route registry - consolidates all route mounting
│   ├── auth.js             # Authentication endpoints (public)
│   ├── admin.js            # Admin management endpoints
│   └── buyer/              # Buyer app routes (require authentication)
│       ├── products.js     # Product catalog & filtering
│       ├── orders.js       # Order creation & tracking
│       └── addresses.js    # Address management
└── data/
    └── db.json             # Persistent database file (auto-created)
```

## Quick File Finder

### Want to modify...

| Task | File |
|------|------|
| Change product data | `constants/products.js` |
| Update product filtering | `routes/buyer/products.js` |
| Modify order logic | `routes/buyer/orders.js` |
| Manage user addresses | `routes/buyer/addresses.js` |
| Change database operations | `config/db.js` |
| Update JWT authentication | `middleware/auth.js` |
| Add admin features | `routes/admin.js` |
| Change OTP flow | `routes/auth.js` |
| Register new routes | `routes/index.js` |
| Start server | `index.js` |

## Key Architecture

### Database (`config/db.js`)
- Reads/writes to `backend/data/db.json`
- Schema:
  ```javascript
  {
    users: { phone: userData },
    otpSessions: { phone: { otp, createdAt } },
    orders: [order objects],
    pendingOrders: [order summaries],
    productOverrides: { productId: price }
  }
  ```
- Key functions:
  - `getDb()` - Read current database
  - `updateDb(mutator)` - Apply changes atomically
  - `getUser(phone)` - Retrieve user
  - `saveUser(phone, userData)` - Save user

### Routes (`routes/index.js`)
All routes are registered in one place for easy overview:
- **Public**: `/api/auth` - Login/OTP
- **Buyer**: `/api/products`, `/api/orders`, `/api/addresses` - Shopping features
- **Admin**: `/api/admin` - Management

### Buyer Features
- **Products** (`buyer/products.js`):
  - `GET /categories` - List categories
  - `GET /` - Products with optional filters
  - `GET /:id` - Single product (filters only priced items)
  
- **Orders** (`buyer/orders.js`):
  - `GET /` - User's orders
  - `POST /` - Create order
  - `GET /carriers` - Available delivery carriers
  
- **Addresses** (`buyer/addresses.js`):
  - `GET /` - User's addresses
  - `POST /` - Add new address

### Admin Features
- `GET /summary` - Dashboard stats
- `GET /products` - All products with current prices
- `PUT /products/:id` - Set product price
- `GET /orders` - Pending orders
- `PATCH /orders/:id/dispatch` - Mark order dispatched
- `DELETE /orders/dispatched` - Clear dispatched orders

## Running the Server

```bash
cd backend
npm install
npm run dev        # Development mode with watch
npm start          # Production mode
```

Server runs on `http://localhost:3001`

## Key Principles

✅ **Single Responsibility** - Each file has one clear purpose
✅ **Easy Navigation** - Clear folder structure mirrors API structure
✅ **Centralized Routes** - All routes registered in `routes/index.js`
✅ **Configuration Separation** - Constants and DB logic separate from routes
✅ **Middleware Isolation** - Auth logic in dedicated middleware file
✅ **Feature Grouping** - Buyer routes grouped together

## Example: Adding a New Endpoint

1. Create handler in appropriate route file
2. Add route registration in `routes/index.js`
3. Update API client in frontend if needed

```javascript
// Example: routes/buyer/reviews.js
router.get('/products/:id/reviews', (req, res) => {
  // Get product reviews
});

// Then in routes/index.js:
import buyerReviewRoutes from './buyer/reviews.js';
app.use('/api/reviews', buyerReviewRoutes);
```

## Migration Notes

**Old Structure → New Structure:**
- `store.js` → `config/db.js` (same functions, new location)
- `data/products.js` → `constants/products.js` (same data, new location)
- `routes/products.js` → `routes/buyer/products.js`
- `routes/orders.js` → `routes/buyer/orders.js`
- `routes/addresses.js` → `routes/buyer/addresses.js`

All imports have been updated. The new structure is backward compatible - the API and database schema remain unchanged.

---

**Happy coding!** Use this guide to quickly locate files and understand the backend architecture.
