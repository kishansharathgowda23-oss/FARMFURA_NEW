import cors from 'cors';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { setupRoutes } from './routes/index.js';
import { authMiddleware } from './middleware/auth.js';
import { getUser } from './config/db.js';
import { connectMongo } from './config/mongo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3001;
const publicDir = path.join(__dirname, '..', 'public');
const frontendDistDir = path.join(__dirname, '..', '..', 'frontend', 'dist');

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.static(publicDir));
app.use(express.static(frontendDistDir));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'farmfura-api' });
});

// Setup all routes
setupRoutes(app);

// Admin page
app.get('/admin', (_req, res) => {
  res.sendFile(path.join(publicDir, 'admin.html'));
});

// User profile endpoint
app.get('/api/me', authMiddleware, (req, res) => {
  const user = getUser(req.user.phone);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({
    phone: user.phone,
    name: user.name,
    addresses: user.addresses || [],
  });
});

// React frontend fallback for production deployments
app.get(/^\/(?!api\/).*/, (_req, res) => {
  const indexPath = path.join(frontendDistDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    return res.status(404).send('Frontend build not found. Run npm run build before starting the server.');
  }
  return res.sendFile(indexPath);
});

// Start server
connectMongo().catch((error) => {
  console.error('MongoDB connection failed:', error.message);
}).finally(() => {
  app.listen(PORT, () => {
    console.log(`Farmfura API running at http://localhost:${PORT}`);
  });
});
