# Farmfura - Production Deployment Checklist

Complete checklist for deploying Farmfura to production with MongoDB, Firebase, and Excel export.

---

## PRE-DEPLOYMENT CHECKLIST

### ✅ Code Review
- [ ] All code committed to Git
- [ ] No hardcoded credentials in code
- [ ] No `.env` file in Git (only `.env.example`)
- [ ] `node_modules/` in `.gitignore`
- [ ] Build succeeds: `npm run build`

### ✅ Environment Setup
- [ ] MongoDB Atlas cluster created
- [ ] Database user created with strong password
- [ ] Network access configured (whitelist server IP)
- [ ] Connection string tested locally
- [ ] Firebase project created
- [ ] Firebase Authentication enabled (Phone provider)
- [ ] Service account JSON downloaded

### ✅ Local Testing
- [ ] Backend starts without errors
- [ ] Frontend builds successfully
- [ ] OTP flow works (send & verify)
- [ ] Product browsing works
- [ ] Order creation works
- [ ] Admin login works
- [ ] Excel export generates file
- [ ] MongoDB orders are saved
- [ ] Firebase OTP integration (if enabled)

---

## STEP-BY-STEP DEPLOYMENT GUIDE

### STEP 1: Prepare Code

```bash
# Navigate to project root
cd /path/to/FARMFURA_NEW

# Clean build
rm -rf frontend/dist
npm run build

# Verify build succeeded
ls -la frontend/dist/index.html
```

### STEP 2: Create Production .env File

```bash
# Copy example
cp .env.example .env

# Edit with production values
nano .env  # or use your editor
```

**Required Values:**

```env
# Server
PORT=3001
NODE_ENV=production

# JWT (generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
JWT_SECRET=<32-char-random-string>

# Admin (generate with: node setup.js)
ADMIN_PHONE_PEPPER=<your-secret>
ADMIN_PHONE_HASH=<your-hash>

# MongoDB Atlas
MONGO_URI=mongodb+srv://farmfura_user:PASSWORD@cluster0.mongodb.net/farmfura?retryWrites=true&w=majority
MONGO_DB_NAME=farmfura

# Firebase (from service account JSON)
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"..."}
```

### STEP 3: Choose Hosting Platform

#### Option A: Render.com (Recommended - Easiest)

**3A.1: Push to GitHub**
```bash
git init
git add .
git commit -m "Farmfura production deployment"
git remote add origin https://github.com/yourusername/farmfura.git
git push -u origin main
```

**3A.2: Connect on Render**
1. Go to https://render.com
2. Sign in with GitHub
3. Click **New** → **Web Service**
4. Select your GitHub repository
5. Fill in:
   - **Name:** farmfura
   - **Region:** Select closest to users
   - **Branch:** main
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** Free (or paid if needed)

**3A.3: Add Environment Variables**
1. Click **Environment** section
2. Add each variable from your `.env`:
   - `PORT=3001`
   - `NODE_ENV=production`
   - `JWT_SECRET=...`
   - `ADMIN_PHONE_PEPPER=...`
   - `ADMIN_PHONE_HASH=...`
   - `MONGO_URI=...`
   - `MONGO_DB_NAME=farmfura`
   - `FIREBASE_SERVICE_ACCOUNT_JSON=...`

**3A.4: Deploy**
1. Click **Create Web Service**
2. Wait for build to complete (3-5 minutes)
3. Access at: `https://farmfura.onrender.com`
4. Auto-deploys on git push

---

#### Option B: Railway.app

**3B.1: Push to GitHub** (same as above)

**3B.2: Connect on Railway**
1. Go to https://railway.app
2. Click **New Project** → **Deploy from GitHub**
3. Select repository
4. Click **Add Variables**
5. Paste all environment variables
6. Deploy starts automatically
7. Access via provided Railway URL

---

#### Option C: Self-Hosted VPS (Ubuntu)

**3C.1: Connect to Server**
```bash
ssh ubuntu@your-server-ip
```

**3C.2: Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get update
sudo apt-get install -y nodejs git nginx
```

**3C.3: Clone Project**
```bash
cd /var/www
sudo git clone https://github.com/yourusername/farmfura.git
cd farmfura
sudo chown -R $USER:$USER .
```

**3C.4: Install & Build**
```bash
npm install
npm run build
```

**3C.5: Create .env File**
```bash
nano .env
# Paste all production environment variables
# Save: Ctrl+O, Enter, Ctrl+X
```

**3C.6: Install PM2 (Process Manager)**
```bash
sudo npm install -g pm2
pm2 start npm --name farmfura -- start
pm2 startup
pm2 save
```

**3C.7: Setup Nginx Reverse Proxy**
```bash
sudo nano /etc/nginx/sites-available/farmfura
```

Add:
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    # Redirect HTTP to HTTPS (if you have SSL)
    # return 301 https://$server_name$request_uri;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/farmfura /etc/nginx/sites-enabled/
sudo nginx -t  # Test config
sudo systemctl restart nginx
```

**3C.8: Setup HTTPS (Let's Encrypt)**
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

---

### STEP 4: Verify Deployment

#### Test API Health
```bash
curl https://your-domain.com/api/health
```

Expected response:
```json
{"status":"ok","service":"farmfura-api"}
```

#### Test OTP Endpoint
```bash
curl -X POST https://your-domain.com/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210"}'
```

#### Access Frontend
- Visit: `https://your-domain.com`
- Should see buyer app

#### Access Admin
- Visit: `https://your-domain.com/admin`
- Should see admin login

#### Test Order Export
1. Login as admin
2. Click **Export Orders**
3. File should download

### STEP 5: Monitor Deployment

#### Check Logs (Render)
```
Dashboard > farmfura > Logs
```

#### Check Logs (Railway)
```
Project > Deployments > View Logs
```

#### Check Logs (VPS)
```bash
pm2 logs farmfura
```

#### Monitor MongoDB
1. Login to MongoDB Atlas
2. Go to **Metrics**
3. Monitor:
   - Connection count
   - Database operations
   - Storage usage

---

## POST-DEPLOYMENT TASKS

### ✅ Immediate Actions
- [ ] Test all critical flows (OTP, orders, admin)
- [ ] Verify MongoDB is receiving data
- [ ] Check server logs for errors
- [ ] Test Excel export
- [ ] Test with real products/prices

### ✅ Security
- [ ] Change default admin phone pepper
- [ ] Update ADMIN_PHONE_HASH with real admin phone
- [ ] Enable HTTPS (done auto on Render/Railway)
- [ ] Setup daily backups (MongoDB Atlas backup)
- [ ] Monitor error logs

### ✅ Performance
- [ ] Monitor response times
- [ ] Check database query performance
- [ ] Setup CDN for static files (optional)
- [ ] Enable caching in Nginx (optional)

### ✅ Setup Custom Domain (Optional)
1. **Render:** Settings > Custom Domain
2. **Railway:** Settings > Domains
3. **VPS:** Update DNS records to point to server IP

---

## TROUBLESHOOTING DEPLOYMENT

### Build Fails
```bash
# Clear cache and rebuild
rm -rf node_modules package-lock.json
npm install
npm run build
```

### MongoDB Connection Error
- Verify connection string has no typos
- Check username/password are URL-encoded
- Ensure IP is whitelisted in MongoDB Atlas
- Test connection locally first

### Firebase Not Working
- Verify JSON is valid (no line breaks)
- Check service account has correct permissions
- Test Firebase locally before deploying

### Port 3001 Already in Use
- Change PORT env variable
- Or kill process: `lsof -ti:3001 | xargs kill -9`

### Static Files Not Serving
- Verify `npm run build` completed
- Check `frontend/dist` exists
- Verify build paths in `backend/src/index.js`

### Orders Not Appearing
- Check MongoDB connection
- Verify MONGO_URI in environment
- Check MongoDB Atlas has data
- Try exporting to Excel

---

## MAINTENANCE TASKS

### Daily
- [ ] Monitor error logs
- [ ] Check MongoDB space usage
- [ ] Verify orders are being saved

### Weekly
- [ ] Export and backup orders Excel file
- [ ] Check server CPU/memory usage
- [ ] Review Firebase logs

### Monthly
- [ ] Update Node.js packages: `npm update`
- [ ] Review security logs
- [ ] Verify backups are working
- [ ] Check database indexes performance

---

## ROLLBACK PROCEDURE

If deployment has critical issues:

**Render/Railway:**
1. Go to Deployments
2. Select previous working deployment
3. Click "Redeploy"

**VPS:**
```bash
cd /var/www/farmfura
git revert HEAD
npm run build
pm2 restart farmfura
```

---

## PERFORMANCE OPTIMIZATION (Advanced)

### Enable Response Caching
```nginx
# Add to Nginx config
location /api/products {
    proxy_cache_valid 200 1h;
}
```

### Enable Database Indexing
```bash
# In MongoDB Atlas, create indexes on:
# - orders.phone
# - orders.status
# - orders.createdAt
```

### Monitor with New Relic (Optional)
1. Install New Relic Node agent
2. Add license key to env vars
3. Monitor performance dashboard

---

## SUCCESS INDICATORS

✅ Deployment is successful when:
- [ ] Frontend loads at `/`
- [ ] Admin panel accessible at `/admin`
- [ ] API responds at `/api/health`
- [ ] OTP flow works end-to-end
- [ ] Orders save to MongoDB
- [ ] Excel export works
- [ ] No errors in logs
- [ ] Response time < 1 second
- [ ] Database connection stable
- [ ] Firebase OTP working (if enabled)

---

## NEXT STEPS

1. ✅ Complete checklist above
2. ✅ Deploy to production
3. ✅ Verify all features work
4. ✅ Set up monitoring
5. ✅ Document any custom configs
6. ✅ Train team on admin panel
7. ✅ Schedule regular backups

---

## GETTING HELP

- **Deployment issues:** Check logs on your hosting platform
- **MongoDB issues:** Check MongoDB Atlas Support
- **Firebase issues:** Check Firebase Console Logs
- **Code issues:** Review API_DOCUMENTATION.md
