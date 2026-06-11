# Farmfura - Deployment & Setup Guide

Complete step-by-step guide for setting up MongoDB, Firebase, and deploying to production.

---

## TABLE OF CONTENTS

1. [Prerequisites](#prerequisites)
2. [MongoDB Atlas Setup](#mongodb-atlas-setup)
3. [Firebase Admin SDK Setup](#firebase-admin-sdk-setup)
4. [Local Development Setup](#local-development-setup)
5. [Production Deployment](#production-deployment)
6. [Excel Export Feature](#excel-export-feature)
7. [Testing](#testing)
8. [Troubleshooting](#troubleshooting)

---

## PREREQUISITES

- Node.js v20 or higher
- npm v11 or higher
- MongoDB Atlas account (free tier available)
- Firebase project created
- Server host (Render, Railway, Heroku, or own VPS)

---

## MONGODB ATLAS SETUP

### Step 1: Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Click "Sign Up" and create a free account
3. Verify your email

### Step 2: Create a Cluster

1. Click "Create a Deployment"
2. Select **Free** tier (M0)
3. Select your preferred cloud provider and region
4. Click "Create Cluster" (wait 5-10 minutes for creation)

### Step 3: Create Database User

1. In the MongoDB Atlas dashboard, click **Database Access**
2. Click **Add New User**
3. Enter username: `farmfura_user`
4. Password: Generate strong password (copy it safely)
5. Role: **readWriteAnyDatabase**
6. Click **Add User**

### Step 4: Setup Network Access

1. Go to **Network Access**
2. Click **Add IP Address**
3. Choose **Allow Access from Anywhere** (0.0.0.0/0)
4. Click **Confirm**

### Step 5: Get Connection String

1. In **Clusters**, click **Connect**
2. Choose **Drivers**
3. Select **Node.js** and version 4.0 or later
4. Copy the connection string
5. Replace `<username>` and `<password>` with your credentials

**Example Connection String:**
```
mongodb+srv://farmfura_user:YOUR_PASSWORD@cluster0.mongodb.net/farmfura?retryWrites=true&w=majority
```

---

## FIREBASE ADMIN SDK SETUP

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click **Create a project**
3. Enter project name: `farmfura`
4. Accept terms and click **Continue**
5. Disable Google Analytics (can enable later)
6. Click **Create Project**

### Step 2: Enable Authentication

1. In Firebase console, click **Authentication** (left sidebar)
2. Click **Get Started**
3. Choose **Phone** provider
4. Toggle **Enable**
5. Add test phone numbers (optional):
   - Add +91XXXXXXXXXX format numbers for testing

### Step 3: Get Service Account JSON

1. Go to **Project Settings** (⚙️ icon, top right)
2. Click **Service Accounts** tab
3. Click **Generate New Private Key**
4. A JSON file will download - keep it safe!
5. **Copy the entire JSON content** (you'll need this for env variable)

### Step 4: Enable Realtime Database (Optional)

1. Click **Realtime Database** (left sidebar)
2. Click **Create Database**
3. Choose region
4. Start in **test mode**
5. Click **Enable**

---

## LOCAL DEVELOPMENT SETUP

### Step 1: Create .env File

1. Copy `.env.example` to `.env` in the root directory
2. Fill in the values:

```bash
cp .env.example .env
```

### Step 2: Set MongoDB Connection

Open `.env` and update:

```env
MONGO_URI=mongodb+srv://farmfura_user:YOUR_PASSWORD@cluster0.mongodb.net/farmfura?retryWrites=true&w=majority
MONGO_DB_NAME=farmfura
```

### Step 3: Set Firebase Service Account

1. Open the downloaded JSON file with a text editor
2. Copy the entire content
3. In `.env`, update `FIREBASE_SERVICE_ACCOUNT_JSON`:

```env
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"farmfura-xxxxx",...}
```

**Or** create `backend/firebase-service-account.json` and load it:

```javascript
// backend/src/config/firebaseAdmin.js modification:
import fs from 'fs';

function readServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  }
  try {
    return JSON.parse(fs.readFileSync('./firebase-service-account.json', 'utf8'));
  } catch {
    return null;
  }
}
```

### Step 4: Generate Admin Phone Hash

```bash
node -e "
const crypto = require('crypto');
const phone = '9876543210'; // Your admin phone number
const pepper = 'your-admin-phone-pepper-secret';
const hash = crypto.createHmac('sha256', pepper).update(phone).digest('hex');
console.log('ADMIN_PHONE_HASH=' + hash);
"
```

Update `.env`:

```env
ADMIN_PHONE_PEPPER=your-admin-phone-pepper-secret
ADMIN_PHONE_HASH=generated-hash-above
```

### Step 5: Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Access:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001
- Admin: http://localhost:3001/admin
- API Health: http://localhost:3001/api/health

---

## PRODUCTION DEPLOYMENT

### Option 1: Deploy on Render.com

#### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial Farmfura deployment"
git remote add origin https://github.com/yourusername/farmfura.git
git push -u origin main
```

#### Step 2: Create Render Service

1. Go to [Render.com](https://render.com)
2. Sign up with GitHub
3. Click **New** → **Web Service**
4. Connect your GitHub repository
5. Fill in details:
   - **Name:** farmfura
   - **Environment:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
6. Choose **Free Plan** (optional)
7. Click **Create Web Service**

#### Step 3: Set Environment Variables

1. Go to **Environment** section
2. Click **Add Environment Variable** for each:

```env
PORT=3001
NODE_ENV=production
JWT_SECRET=<very-long-random-string>
ADMIN_PHONE_PEPPER=<secret>
ADMIN_PHONE_HASH=<hash>
MONGO_URI=<your-mongodb-atlas-uri>
MONGO_DB_NAME=farmfura
FIREBASE_SERVICE_ACCOUNT_JSON=<entire-json-string>
```

#### Step 4: Deploy

1. Render auto-deploys on git push
2. Check deployment status in **Deployments** tab
3. Your app URL: https://farmfura.onrender.com

### Option 2: Deploy on Railway

1. Go to [Railway.app](https://railway.app)
2. Create new project → Import from GitHub
3. Select your repository
4. Set environment variables (same as above)
5. Deploy automatically starts
6. Access at provided URL

### Option 3: Own VPS (Ubuntu)

#### Install Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

#### Setup Application

```bash
cd /var/www
git clone https://github.com/yourusername/farmfura.git
cd farmfura
npm install
npm run build
```

#### Create .env File

```bash
sudo nano .env
# Paste all environment variables
```

#### Install PM2 (Process Manager)

```bash
sudo npm install -g pm2
pm2 start npm --name "farmfura" -- start
pm2 startup
pm2 save
```

#### Setup Nginx (Reverse Proxy)

```bash
sudo apt-get install nginx
sudo nano /etc/nginx/sites-available/default
```

Add:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Restart:

```bash
sudo systemctl restart nginx
```

---

## EXCEL EXPORT FEATURE

### Accessing Excel Export

**Admin Panel:**
1. Login to `/admin`
2. Click **Export Orders** button
3. File `farmfura-orders.xlsx` downloads

**API Endpoint:**
```bash
GET /api/admin/orders/export
Authorization: Bearer <admin-token>
```

### Excel File Columns

| Column | Description | Example |
|--------|-------------|---------|
| Order ID | Unique order identifier | #FF1234 |
| Buyer Name | Customer name | John Doe |
| Phone | Phone number | 9876543210 |
| Vegetable | Product name | Tomato |
| Quantity | Order quantity | 2.5 kg |
| Total | Order total amount | ₹450 |
| Status | Order status | Pending |
| Date | Order date & time | 2026-06-10 14:30:45 |

### Bulk Features

**View All Orders:** GET `/api/admin/orders`

**Update Order Status:** PATCH `/api/admin/orders/:id/status`
```json
{
  "status": "Packed"
}
```

Status options: `Pending`, `Accepted`, `Packed`, `Out For Delivery`, `Delivered`, `Cancelled`, `Dispatched`

---

## TESTING

### Test OTP Flow

1. **Get OTP:** POST `/api/auth/send-otp`
   ```json
   { "phone": "9876543210" }
   ```

2. **Check backend console** for printed OTP

3. **Verify OTP:** POST `/api/auth/verify-otp`
   ```json
   { "phone": "9876543210", "otp": "123456" }
   ```

4. **Get Token** from response

### Test Order Creation

1. Login as buyer
2. Add products to cart
3. Checkout with valid address
4. Check MongoDB for order document

### Test Admin Dashboard

1. Open `/admin`
2. Enter admin phone number
3. Check console for OTP
4. Verify OTP to login
5. View dashboard statistics
6. Export orders to Excel

---

## TROUBLESHOOTING

### MongoDB Connection Issues

**Error:** `Failed to connect to MongoDB`

**Solutions:**
1. Check connection string is correct
2. Verify username/password (no special chars need escaping)
3. Ensure IP address is whitelisted in MongoDB Atlas
4. Check `MONGO_URI` in `.env`

### Firebase Issues

**Error:** `Firebase Admin is not configured`

**Solutions:**
1. Verify `FIREBASE_SERVICE_ACCOUNT_JSON` is set
2. Check JSON is valid (no line breaks in middle)
3. Verify service account has correct permissions
4. Check Firebase project exists

### Port Already in Use

```bash
# Kill process on port 3001
lsof -ti:3001 | xargs kill -9

# Or use different port
PORT=3002 npm start
```

### Build Errors

```bash
# Clean and rebuild
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Excel Export Empty

- Check orders exist in MongoDB
- Verify admin has correct permissions
- Check browser console for errors

---

## NEXT STEPS

1. ✅ Set up MongoDB Atlas
2. ✅ Configure Firebase Admin SDK
3. ✅ Create .env file with credentials
4. ✅ Test locally
5. ✅ Deploy to production
6. ✅ Set up custom domain (optional)
7. ✅ Configure HTTPS/SSL (Render/Railway do this automatically)

---

## SUPPORT

For issues:
1. Check this guide's Troubleshooting section
2. Review backend logs: `npm run dev`
3. Check MongoDB Atlas dashboard
4. Verify Firebase console
