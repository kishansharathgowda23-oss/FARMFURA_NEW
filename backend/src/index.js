import cors from 'cors';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { setupRoutes } from './routes/index.js';
import { authMiddleware } from './middleware/auth.js';
import { getUser } from './config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'farmfura-api' });
});

// Setup all routes
setupRoutes(app);

// Admin page
app.get('/admin', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'admin.html'));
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

// Start server
app.listen(PORT, () => {
  console.log(`Farmfura API running at http://localhost:${PORT}`);
});
