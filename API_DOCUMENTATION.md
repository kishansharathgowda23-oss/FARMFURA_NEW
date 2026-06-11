# Farmfura API Documentation

Complete API reference for backend integration and testing.

---

## BASE URL

- **Local:** `http://localhost:3001/api`
- **Production:** `https://your-domain.com/api`

---

## AUTHENTICATION

### User Authentication (Buyer)

#### 1. Send OTP
**POST** `/auth/send-otp`

Request:
```json
{
  "phone": "9876543210"
}
```

Response:
```json
{
  "message": "OTP sent to 9876543210"
}
```

---

#### 2. Verify OTP (Buyer)
**POST** `/auth/verify-otp`

Request:
```json
{
  "phone": "9876543210",
  "otp": "123456"
}
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "phone": "9876543210",
    "name": "John Doe",
    "addresses": []
  }
}
```

---

#### 3. Firebase Login
**POST** `/auth/firebase-login`

Request:
```json
{
  "idToken": "eyJhbGciOiJSUzI1NiIsInR5cCI..."
}
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "phone": "9876543210",
    "name": "John Doe",
    "addresses": []
  }
}
```

---

### Admin Authentication

#### 1. Send OTP (Admin)
**POST** `/admin/auth/send-otp`

Request:
```json
{
  "phone": "9876543210"
}
```

Response:
```json
{
  "message": "A 6-digit admin OTP was generated. Check the backend console."
}
```

---

#### 2. Verify OTP (Admin)
**POST** `/admin/auth/verify-otp`

Request:
```json
{
  "phone": "9876543210",
  "otp": "654321"
}
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## BUYER ENDPOINTS

**Headers Required:** `Authorization: Bearer <token>`

### Products

#### Get Categories
**GET** `/products/categories`

Response:
```json
[
  "Vegetables",
  "Fruits",
  "Dairy",
  "Grains"
]
```

---

#### Get Products
**GET** `/products?category=Vegetables&search=tomato`

Query Parameters:
- `category` (optional): Filter by category
- `search` (optional): Search product name

Response:
```json
[
  {
    "id": 1,
    "name": "Tomato",
    "names": {
      "en": "Tomato",
      "kn": "ಟೊಮ್ಯಾಟೋ",
      "hi": "टमाटर"
    },
    "category": "Vegetables",
    "unit": "kg",
    "image": "tomato.jpg",
    "price": 45.50
  }
]
```

---

#### Get Single Product
**GET** `/products/:id`

Response:
```json
{
  "id": 1,
  "name": "Tomato",
  "category": "Vegetables",
  "unit": "kg",
  "price": 45.50,
  "image": "tomato.jpg"
}
```

---

### Addresses

#### Get Addresses
**GET** `/addresses`

Response:
```json
[
  {
    "id": 1,
    "name": "Home",
    "address": "123 Main St, City",
    "city": "Bangalore",
    "zipcode": "560001",
    "isDefault": true
  }
]
```

---

#### Add Address
**POST** `/addresses`

Request:
```json
{
  "name": "Home",
  "address": "123 Main St",
  "city": "Bangalore",
  "zipcode": "560001",
  "phone": "9876543210",
  "isDefault": true
}
```

Response:
```json
{
  "id": 1,
  "name": "Home",
  "address": "123 Main St",
  "city": "Bangalore",
  "zipcode": "560001",
  "phone": "9876543210",
  "isDefault": true
}
```

---

### Orders

#### Get Orders
**GET** `/orders`

Response:
```json
[
  {
    "id": "#FF1234",
    "phone": "9876543210",
    "customer": "John Doe",
    "items": [
      {
        "id": 1,
        "name": "Tomato",
        "quantity": 2.5,
        "unit": "kg",
        "price": 45.50
      }
    ],
    "subtotal": 113.75,
    "deliveryFee": 15,
    "total": 128.75,
    "status": "Pending",
    "deliveryDate": "2026-06-12",
    "deliverySlot": "morning",
    "paymentMethod": "cod"
  }
]
```

---

#### Create Order
**POST** `/orders`

Request:
```json
{
  "items": [
    {
      "id": 1,
      "quantity": 2.5
    }
  ],
  "addressId": 1,
  "deliveryDate": "2026-06-12",
  "deliverySlot": "morning",
  "paymentMethod": "cod"
}
```

Response:
```json
{
  "order": {
    "id": "#FF1234",
    "phone": "9876543210",
    "customer": "John Doe",
    "items": [...],
    "total": 128.75,
    "status": "Pending"
  }
}
```

---

#### Update Order
**PUT** `/orders/:id`

Request:
```json
{
  "items": [
    {
      "id": 1,
      "quantity": 3
    }
  ]
}
```

---

### User Profile

#### Get Profile
**GET** `/me`

Response:
```json
{
  "phone": "9876543210",
  "name": "John Doe",
  "addresses": [...]
}
```

---

## ADMIN ENDPOINTS

**Headers Required:** `Authorization: Bearer <admin-token>`

### Dashboard

#### Get Summary
**GET** `/admin/summary`

Response:
```json
{
  "pendingOrdersCount": 5,
  "totalProducts": 24,
  "totalOrders": 150,
  "completedOrdersCount": 145,
  "totalRevenue": 45250.50
}
```

---

### Products

#### Get All Products
**GET** `/admin/products`

Response:
```json
[
  {
    "id": 1,
    "name": "Tomato",
    "category": "Vegetables",
    "unit": "kg",
    "price": 45.50,
    "isCustom": false
  }
]
```

---

#### Set Product Price
**PUT** `/admin/products/:id`

Request:
```json
{
  "price": 50.00
}
```

Response:
```json
{
  "id": 1,
  "price": 50.00
}
```

---

### Orders

#### Get Pending Orders
**GET** `/admin/orders`

Response:
```json
[
  {
    "id": "#FF1234",
    "phone": "9876543210",
    "customer": "John Doe",
    "items": [...],
    "status": "Pending"
  }
]
```

---

#### Update Order Status
**PATCH** `/admin/orders/:id/status`

Request:
```json
{
  "status": "Packed"
}
```

Valid Status Values:
- `Pending`
- `Accepted`
- `Packed`
- `Out For Delivery`
- `Delivered`
- `Cancelled`
- `Dispatched`

Response:
```json
{
  "id": "#FF1234",
  "status": "Packed"
}
```

---

#### Mark Order Dispatched
**PATCH** `/admin/orders/:id/dispatch`

Response:
```json
{
  "success": true
}
```

---

#### Export Orders to Excel
**GET** `/admin/orders/export`

Returns: XLSX file download

---

#### Get Delivery Charge
**GET** `/admin/delivery-charge`

Response:
```json
{
  "deliveryCharge": 15
}
```

---

## ERROR RESPONSES

### 400 Bad Request
```json
{
  "error": "Invalid request parameters"
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "error": "Admin access required."
}
```

### 404 Not Found
```json
{
  "error": "Order not found."
}
```

### 500 Server Error
```json
{
  "error": "Internal server error"
}
```

---

## TESTING WITH cURL

### Send OTP
```bash
curl -X POST http://localhost:3001/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "9876543210"}'
```

### Verify OTP
```bash
curl -X POST http://localhost:3001/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "9876543210", "otp": "123456"}'
```

### Get Products
```bash
curl -X GET "http://localhost:3001/api/products?category=Vegetables" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Create Order
```bash
curl -X POST http://localhost:3001/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "items": [{"id": 1, "quantity": 2.5}],
    "addressId": 1,
    "deliveryDate": "2026-06-12",
    "paymentMethod": "cod"
  }'
```

### Export Orders (Admin)
```bash
curl -X GET http://localhost:3001/api/admin/orders/export \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -o orders.xlsx
```

---

## RATE LIMITS

- OTP requests: 1 request per 30 seconds per phone number
- Admin OTP: Same as above

---

## WEBHOOKS (Future)

Not yet implemented. Will support:
- Order status updates
- Payment confirmations
- SMS/Email notifications
