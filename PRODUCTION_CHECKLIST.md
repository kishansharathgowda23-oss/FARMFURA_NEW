# Farmfura - Production Deployment Checklist & Guide

Complete checklist and guide for deploying Farmfura to production.

---

## ✅ PRE-DEPLOYMENT VERIFICATION

### Code Quality
- [ ] All files committed to Git
- [ ] No hardcoded secrets in code
- [ ] No TODO or FIXME comments in production code
- [ ] All console.logs are meaningful (not debug logs)
- [ ] Error handling in all endpoints

### Dependencies
- [ ] `npm install` runs without errors
- [ ] No security vulnerabilities: `npm audit`
- [ ] All dependencies are listed in package.json
- [ ] Node.js version matches (v20+)

### Configuration
- [ ] .env file created with all required variables
- [ ] .env file NOT committed to Git
- [ ] .env.example is up-to-date
- [ ] All env variables documented

### Database
- [ ] MongoDB Atlas cluster created
- [ ] Database user created with strong password
- [ ] Network access configured
- [ ] Connection string verified
- [ ] Database indexes created

### Frontend
- [ ] `npm run build` completes successfully
- [ ] frontend/dist/ folder created with index.html
- [ ] No broken links or missing assets
- [ ] Mobile responsive tested
- [ ] API_BASE URL correct for production

### Backend
- [ ] Routes return proper error responses
- [ ] CORS configured correctly
- [ ] Input validation on all endpoints
- [ ] Rate limiting on OTP endpoint
- [ ] Logging configured (not too verbose)

---

## 📋 REQUIRED ENVIRONMENT VARIABLES

Copy `.env.example` to `.env` and fill in:

```env
# ===========================================
# REQUIRED FOR ALL DEPLOYMENTS
# ===========================================

PORT=3001
NODE_ENV=production

# JWT Secret (generate: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
JWT_SECRET=<min-32-chars-random-string>

# Admin authentication (generate: node setup.js)
ADMIN_PHONE_PEPPER=<your-secret-pepper>
ADMIN_PHONE_HASH=<sha256-hash-of-phone>

# ===========================================
# OPTIONAL BUT RECOMMENDED
# ===========================================

# MongoDB Atlas (for production data storage)
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/farmfura
MONGO_DB_NAME=farmfura

# Firebase Admin SDK (for OTP authentication)
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
```

**To generate ADMIN_PHONE_HASH:**
```bash
node setup.js
```

---

## 🚀 DEPLOYMENT STEPS

### Step 1: Prepare Code

```bash
# Navigate to project root
cd /path/to/FARMFURA_NEW

# Verify everything is clean
git status

# Build frontend
npm run build

# Verify build succeeded
ls -la frontend/dist/index.html
```

### Step 2: Create .env File

Create `.env` in project root with all variables from **REQUIRED ENVIRONMENT VARIABLES** section above.

**CRITICAL:** Never commit .env to Git!

```bash
# Verify .gitignore includes .env
grep "^\.env$" .gitignore
```

### Step 3: Test Locally Before Deploying

```bash
# Terminal 1: Start backend
npm run dev:backend

# Terminal 2: Test API
curl http://localhost:3001/api/health

# Should return:
# {"status":"ok","service":"farmfura-api"}
```

### Step 4: Choose Deployment Platform

#### OPTION A: Render.com (Easiest - 15 minutes)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Production deployment"
   git push
   ```

2. **Create Render Service**
   - Go to https://render.com
   - Click "New +" > "Web Service"
   - Connect GitHub repo
   - Name: `farmfura`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Choose plan (Free or Paid)

3. **Add Environment Variables**
   - In Render dashboard, go to Environment
   - Add all variables from .env
   - Save

4. **Deploy**
   - Click "Create Web Service"
   - Auto-deploys on git push
   - Access at: https://farmfura.onrender.com

#### OPTION B: Railway.app (20 minutes)

1. Go to https://railway.app
2. Create new project from GitHub
3. Add environment variables
4. Deploy (auto)
5. Access at provided Railway URL

#### OPTION C: Own VPS (Linux - 45 minutes)

**Install Node.js & Dependencies:**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get update
sudo apt-get install -y nodejs git nginx

# Clone repository
cd /var/www
sudo git clone https://github.com/yourusername/farmfura.git
cd farmfura
sudo chown -R $USER:$USER .
```

**Setup Application:**
```bash
# Install & build
npm install
npm run build

# Create .env file
nano .env
# Paste all environment variables
# Save: Ctrl+O, Enter, Ctrl+X

# Test startup
npm start
# Should see: "Farmfura API running at http://localhost:3001"
```

**Setup Process Manager (PM2):**
```bash
sudo npm install -g pm2
pm2 start npm --name farmfura -- start
pm2 startup
pm2 save
```

**Setup Nginx Reverse Proxy:**
```bash
sudo nano /etc/nginx/sites-available/farmfura
```

Add:
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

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

Enable and test:
```bash
sudo ln -s /etc/nginx/sites-available/farmfura /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

**Setup HTTPS (Let's Encrypt):**
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## 🧪 VERIFICATION AFTER DEPLOYMENT

### Health Check
```bash
curl https://your-domain.com/api/health
# Expected: {"status":"ok","service":"farmfura-api"}
```

### Test OTP Flow
```bash
curl -X POST https://your-domain.com/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210"}'
```

### Test Products API
```bash
# First, get a token by completing OTP flow above, then:
curl https://your-domain.com/api/products \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Access Frontends
- **Buyer App:** https://your-domain.com
- **Admin Panel:** https://your-domain.com/admin

### Test Order Export
1. Login to admin panel
2. Click "Export Orders"
3. Excel file should download

---

## 📊 MONITORING IN PRODUCTION

### Logs

**Render:**
```
Dashboard > farmfura > Logs tab
```

**Railway:**
```
Project > Deployments > View Logs
```

**VPS with PM2:**
```bash
pm2 logs farmfura
pm2 monit
```

### Performance Monitoring

**MongoDB Atlas:**
- Login > Clusters > Monitoring
- Check: Operations/sec, Memory, Connections

**Render/Railway:**
- Built-in CPU, Memory, Network monitoring

**VPS:**
```bash
# Check resource usage
htop

# Check disk space
df -h

# Check database
mongosh "your-connection-string"
> db.orders.count()
```

---

## 🔄 MAINTENANCE TASKS

### Daily
- [ ] Check error logs
- [ ] Verify API responds
- [ ] MongoDB connection stable

### Weekly
- [ ] Check response times
- [ ] Review security logs
- [ ] Monitor disk usage

### Monthly
- [ ] Update dependencies: `npm update`
- [ ] Review error patterns
- [ ] Test backup/restore
- [ ] Check database indexes

### Quarterly
- [ ] Security audit
- [ ] Load testing
- [ ] Database cleanup
- [ ] Plan scaling

---

## 🐛 TROUBLESHOOTING

### Backend won't start
```bash
# Check for port conflicts
lsof -i:3001

# Check for syntax errors
npm start

# Check environment variables
echo $JWT_SECRET
echo $MONGO_URI
```

### MongoDB connection fails
- Verify connection string: no typos
- Whitelist server IP in MongoDB Atlas
- Check username/password URL encoding
- Test from server: `mongosh "connection-string"`

### Firebase not working
- Verify JSON is valid (no broken lines)
- Check service account permissions
- Verify Firebase project exists
- Check OTP is enabled in Firebase console

### Frontend not loading
- Check `npm run build` succeeded
- Verify `frontend/dist/index.html` exists
- Check nginx proxy configuration
- Check CORS headers

### Excel export empty
- Verify orders exist: `db.orders.count()`
- Check admin token is valid
- Verify MONGO_URI is set
- Check permissions

---

## 🔒 SECURITY CHECKLIST

- [ ] All secrets in .env (not in code)
- [ ] .env in .gitignore
- [ ] HTTPS enabled (Render/Railway auto, use Let's Encrypt for VPS)
- [ ] CORS restricted to needed domains
- [ ] Input validation on all endpoints
- [ ] Rate limiting on OTP endpoint
- [ ] Database backups enabled
- [ ] Error messages don't leak system info
- [ ] API keys rotated periodically
- [ ] Monitor for unusual activity

---

## 📈 SCALING CONSIDERATIONS

When you need to scale:

1. **Increase MongoDB tier** if approaching 512MB
2. **Add Redis cache** for products
3. **Enable database indexes** on:
   - orders.phone
   - orders.status
   - orders.createdAt
4. **Use CDN** for static assets
5. **Add load balancer** for multiple instances
6. **Monitor with APM tool** (New Relic, DataDog)

---

## ✅ SUCCESS CRITERIA

Your deployment is successful when:

- [ ] API health check returns 200
- [ ] Frontend loads without errors
- [ ] Admin panel accessible
- [ ] OTP flow works end-to-end
- [ ] Orders save to database
- [ ] Excel export works
- [ ] Response times < 1s
- [ ] No console errors
- [ ] Logs show normal operation
- [ ] Backup running automatically

---

## 📞 EMERGENCY PROCEDURES

### Database Down
1. Check MongoDB Atlas status
2. Verify connection string
3. Check whitelist IP
4. Restart app: `pm2 restart farmfura`

### High Error Rate
1. Check logs immediately
2. Check recent code changes
3. Rollback if needed: `git revert HEAD`
4. Redeploy

### Security Breach
1. Rotate JWT_SECRET immediately
2. Update environment variables
3. Redeploy
4. Check logs for suspicious activity
5. Notify users if needed

---

## 📚 Additional Resources

- MongoDB Atlas: https://www.mongodb.com/cloud/atlas
- Firebase Console: https://console.firebase.google.com
- Render Docs: https://render.com/docs
- Railway Docs: https://railway.app/docs
- Let's Encrypt: https://letsencrypt.org

---

## 🎯 NEXT STEPS SUMMARY

1. ✅ Verify all code is clean and committed
2. ✅ Create .env file with all required variables
3. ✅ Test locally: `npm run dev:backend` + `npm run dev:frontend`
4. ✅ Choose deployment platform
5. ✅ Follow platform-specific deployment steps
6. ✅ Verify deployment with health checks
7. ✅ Monitor logs and performance
8. ✅ Set up automated backups
9. ✅ Plan maintenance schedule

---

**Good luck with your deployment! 🚀**
