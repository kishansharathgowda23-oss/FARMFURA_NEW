# ✅ FARMFURA - Setup Complete!

Complete guide for setting up MongoDB, Firebase, and deploying your Farmfura app.

---

## 📦 WHAT HAS BEEN COMPLETED

Your Farmfura project now includes:

### ✅ Code Enhancements
1. **Improved MongoDB Integration** - Better order handling for production
2. **Enhanced Excel Export** - More detailed order information:
   - Unit prices
   - Line totals
   - Payment methods
   - Delivery details
   - Formatted with bold headers
3. **Better Error Handling** - Async/await patterns
4. **Async Admin Routes** - Full MongoDB support

### ✅ Documentation Created
1. ✅ **DEPLOYMENT_GUIDE.md** - Complete step-by-step setup guide
2. ✅ **API_DOCUMENTATION.md** - Full API reference with examples
3. ✅ **DEPLOYMENT_CHECKLIST.md** - Production deployment checklist
4. ✅ **QUICK_REFERENCE.md** - Fast lookup guide
5. ✅ **.env.example** - Environment template
6. ✅ **setup.js** - Interactive setup helper

### ✅ Features Ready
- ✅ MongoDB for orders (production)
- ✅ Firebase OTP authentication
- ✅ Excel export with detailed order info
- ✅ Admin order management
- ✅ JSON file fallback for development
- ✅ Full API with error handling

---

## 🚀 QUICK START (5 MINUTES)

### Step 1: Run Setup Helper
```bash
# In project root
node setup.js
```

This will:
- Generate admin phone hash
- Generate JWT secret
- Create .env file (optional)

### Step 2: Set MongoDB Connection

#### A. Create MongoDB Atlas Account (5 min)
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up (free)
3. Create cluster (M0 - free tier)
4. Create database user
5. Whitelist your IP
6. Get connection string

#### B. Update .env
```bash
# After running setup.js, edit .env
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/farmfura
MONGO_DB_NAME=farmfura
```

### Step 3: Set Firebase (Optional but Recommended)

#### A. Create Firebase Project (5 min)
1. Go to https://console.firebase.google.com
2. Create new project
3. Enable Phone authentication
4. Download service account JSON

#### B. Update .env
```bash
# Copy entire JSON from service account file
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
```

### Step 4: Start Servers
```bash
# Terminal 1
npm run dev:backend

# Terminal 2
npm run dev:frontend
```

Access:
- Frontend: http://localhost:5173
- Admin: http://localhost:3001/admin
- API: http://localhost:3001/api

---

## 📋 STEP-BY-STEP MONGODB SETUP

### Prerequisites
- Email address
- Phone number (optional for SMS verification)

### Step 1: Create Account

1. Visit **https://www.mongodb.com/cloud/atlas**
2. Click **Sign Up** (top right)
3. Choose **Email/Password**
4. Enter:
   - First name
   - Last name  
   - Email
   - Password (strong!)
   - Agree to terms
5. Click **Sign Up**
6. Verify email (check inbox)

### Step 2: Create Organization & Project

1. After email verification, you'll be on **onboarding page**
2. Enter:
   - **Organization name:** Farmfura
   - **Project name:** farmfura-db
3. Click **Create Organization**

### Step 3: Create Cluster

1. Click **Build a Database** button
2. Choose **Free (M0)** - includes 512MB storage
3. Choose your cloud provider:
   - AWS (recommended for India: ap-south-1)
   - Or Google Cloud
   - Or Azure
4. Select **Region:** 
   - India: ap-south-1 (Mumbai)
   - Europe: eu-west-1 (Ireland)
5. Click **Create Cluster**
6. **Wait 5-10 minutes** for cluster to be created

### Step 4: Create Database User

1. While cluster is creating, click **Database Access** (left sidebar)
2. Click **Add New Database User**
3. Fill in:
   - **Authentication Method:** Password
   - **Username:** `farmfura_user`
   - **Password:** Click **Autogenerate** (strong password!)
   - **Copy the password** - you'll need it!
4. Set:
   - **Built-in Role:** `readWriteAnyDatabase`
5. Click **Add User**

**Save this password!** You'll need it for connection string.

### Step 5: Setup Network Access

1. Click **Network Access** (left sidebar)
2. Click **Add IP Address**
3. Choose **Allow Access from Anywhere** (0.0.0.0/0)
   - This allows connection from any IP
   - For production, restrict to your server IP
4. Click **Confirm**

### Step 6: Get Connection String

1. Go to **Clusters** (left sidebar)
2. Find your cluster
3. Click **Connect**
4. Choose **Drivers**
5. Select **Node.js** and version **4.0 or later**
6. Copy the connection string:

```
mongodb+srv://farmfura_user:<password>@cluster0.mongodb.net/farmfura?retryWrites=true&w=majority
```

7. **Replace `<password>`** with your actual password (no brackets!)

**Example:**
```
mongodb+srv://farmfura_user:MyStr0ng!Pass123@cluster0.mongodb.net/farmfura?retryWrites=true&w=majority
```

### Step 7: Test Connection

**Option A: From MongoDB Compass (GUI)**
1. Download MongoDB Compass: https://www.mongodb.com/products/compass
2. Paste connection string
3. Click **Connect**
4. Should see databases

**Option B: From Node.js**
```bash
npm install mongodb

node -e "
const { MongoClient } = require('mongodb');
const uri = 'YOUR_CONNECTION_STRING';
const client = new MongoClient(uri);
client.connect().then(() => {
  console.log('✅ Connected to MongoDB!');
  client.close();
}).catch(err => console.error('❌ Connection failed:', err));
"
```

### Step 8: Update .env File

Edit `.env` in your project root:

```env
MONGO_URI=mongodb+srv://farmfura_user:YOUR_PASSWORD@cluster0.mongodb.net/farmfura?retryWrites=true&w=majority
MONGO_DB_NAME=farmfura
```

---

## 🔐 STEP-BY-STEP FIREBASE SETUP

### Prerequisites
- Google account
- Firebase project

### Step 1: Create Firebase Project

1. Visit **https://console.firebase.google.com**
2. Click **Create a project** (or + icon)
3. Enter:
   - **Project name:** farmfura
   - **Region:** Asia-south1 (India)
4. Click **Create project**
5. Wait for project to be created (1-2 minutes)

### Step 2: Enable Phone Authentication

1. In Firebase console, click **Authentication** (left sidebar)
2. Click **Get Started**
3. Look for **Phone** provider
4. Click on it
5. Toggle **Enable**
6. Add your test phone numbers (optional):
   - Click **Add testing phone number**
   - Enter: +91XXXXXXXXXX
   - Generate OTP: 123456 (or any 6 digits)
7. Click **Save**

### Step 3: Get Service Account JSON

1. Click ⚙️ **Project Settings** (top right)
2. Click **Service Accounts** tab
3. Click **Generate New Private Key**
4. **A JSON file will download** - keep it safe!
5. Open the JSON file with a text editor
6. Copy the entire content

**Example JSON:**
```json
{
  "type": "service_account",
  "project_id": "farmfura-xxxxx",
  "private_key_id": "key123",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxx@farmfura-xxxxx.iam.gserviceaccount.com",
  ...
}
```

### Step 4: Update .env File

Edit `.env` in your project root:

```env
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"farmfura-xxxxx",...}
```

**Important:** Paste the entire JSON as one line (no line breaks in the middle)

### Step 5: Test Firebase Connection

When you run backend:
```bash
npm run dev:backend
```

You should see in console:
```
MongoDB disabled: MONGO_URI is not set. Using JSON file storage.
Farmfura API running at http://localhost:3001
```

Or if Firebase is working:
```
Firebase Admin SDK initialized
MongoDB connected
Farmfura API running at http://localhost:3001
```

### Step 6: Test OTP Flow

1. Open http://localhost:3001/admin
2. Enter admin phone number
3. Backend console will print OTP
4. Enter OTP on page
5. Should login successfully

---

## 📊 EXCEL EXPORT GUIDE

### How to Use

#### From Admin Panel
1. Login to http://localhost:3001/admin
2. Look for **Export Orders** button
3. Click it
4. File `farmfura-orders-DATE.xlsx` downloads

#### From API (cURL)
```bash
curl -X GET http://localhost:3001/api/admin/orders/export \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -o orders.xlsx
```

### Excel File Contents

**Columns:**
| # | Column | Example |
|---|--------|---------|
| 1 | Order ID | #FF1234 |
| 2 | Buyer Name | John Doe |
| 3 | Phone | 9876543210 |
| 4 | Vegetable | Tomato |
| 5 | Quantity | 2.5 kg |
| 6 | Unit Price | ₹45.50 |
| 7 | Line Total | ₹113.75 |
| 8 | Delivery Fee | ₹15.00 |
| 9 | Order Total | ₹128.75 |
| 10 | Payment | COD |
| 11 | Status | Pending |
| 12 | Delivery Date | 2026-06-12 |
| 13 | Date | 2026-06-10 14:30:45 |

### Features
- ✅ Bold headers
- ✅ Multiple items per order (rows)
- ✅ Currency formatted (₹)
- ✅ Auto-sized columns
- ✅ Sorted by date (newest first)

---

## 🧪 TESTING CHECKLIST

### Local Testing

```bash
# ✅ Test 1: OTP Flow
curl -X POST http://localhost:3001/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210"}'
# Check console for OTP

curl -X POST http://localhost:3001/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210","otp":"123456"}'
# Should get token

# ✅ Test 2: Get Products
TOKEN="<token-from-above>"
curl http://localhost:3001/api/products \
  -H "Authorization: Bearer $TOKEN"

# ✅ Test 3: Create Order
curl -X POST http://localhost:3001/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "items":[{"id":1,"quantity":2}],
    "addressId":1,
    "deliveryDate":"2026-06-12",
    "paymentMethod":"cod"
  }'

# ✅ Test 4: Check MongoDB
mongosh "your-connection-string"
> db.orders.findOne()
# Should see the order

# ✅ Test 5: Admin Export
ADMIN_TOKEN="<admin-token>"
curl http://localhost:3001/api/admin/orders/export \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -o test-orders.xlsx
# Check the Excel file
```

---

## 🚀 DEPLOYMENT

### For Production (3 Steps)

1. **Push Code to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Production ready"
   git push
   ```

2. **Deploy on Render.com**
   - Go to https://render.com
   - Connect GitHub repo
   - Set environment variables (from .env)
   - Deploy (takes 3-5 min)

3. **Test on Production**
   - Visit: https://your-domain.onrender.com
   - Login and test orders
   - Export Excel file

See **DEPLOYMENT_CHECKLIST.md** for detailed steps.

---

## 📞 QUICK SUPPORT

### Common Issues

**"MongoDB connection failed"**
- Check connection string has no typos
- Verify IP is whitelisted
- Check password is URL-encoded

**"Firebase not initialized"**
- Verify JSON in FIREBASE_SERVICE_ACCOUNT_JSON
- Ensure no line breaks in middle of JSON
- Check project_id matches your Firebase project

**"Orders not saving"**
- Check MONGO_URI is set
- Verify database user has `readWriteAnyDatabase` role
- Check no errors in console

**"Excel file empty"**
- Verify orders exist in MongoDB
- Check admin token is valid
- Try with local JSON orders first

---

## 📖 DOCUMENTATION

All guides available in project root:

1. **README.md** - Project overview & features
2. **DEPLOYMENT_GUIDE.md** - Complete setup guide (read first!)
3. **API_DOCUMENTATION.md** - All API endpoints
4. **DEPLOYMENT_CHECKLIST.md** - Production checklist
5. **QUICK_REFERENCE.md** - Fast lookup
6. **BACKEND_STRUCTURE.md** - Code architecture
7. **This file** - Setup guide

---

## ✅ NEXT STEPS

1. **Now:** Run `node setup.js`
2. **Then:** Follow MongoDB setup above
3. **Then:** Follow Firebase setup above
4. **Then:** Update .env with credentials
5. **Then:** Run `npm run dev:backend` & `npm run dev:frontend`
6. **Then:** Test all features locally
7. **Then:** Deploy to production (see DEPLOYMENT_CHECKLIST.md)

---

## 🎉 YOU'RE ALL SET!

Your Farmfura app now has:
- ✅ MongoDB for production orders
- ✅ Firebase for OTP authentication
- ✅ Excel export with detailed data
- ✅ Complete API documentation
- ✅ Deployment ready
- ✅ Production security

**Start building!** 🚀
