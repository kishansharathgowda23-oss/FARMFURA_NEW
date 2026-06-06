import { Router } from 'express';
import crypto from 'crypto';
import { getDb, updateDb } from '../config/db.js';
import { products, categories } from '../constants/products.js';
import { adminAuthMiddleware, signAdminToken } from '../middleware/auth.js';

const router = Router();
const ADMIN_PHONE_PEPPER = process.env.ADMIN_PHONE_PEPPER
  || 'farmfura-admin-phone-pepper-v1';
const ADMIN_PHONE_HASH = process.env.ADMIN_PHONE_HASH
  || '80f0285cea1d1b8e107a11a01ab7a991e73f92ca0b1d648dc0cb9f36426473c9';
const ADMIN_OTP_TTL_MS = 5 * 60 * 1000;

function hashOtp(value) {
  return crypto.createHmac('sha256', ADMIN_PHONE_PEPPER)
    .update(`admin-otp:${String(value)}`)
    .digest('hex');
}

function hashPhone(value) {
  return crypto.createHmac('sha256', ADMIN_PHONE_PEPPER).update(String(value)).digest('hex');
}

function hashesMatch(left, right) {
  const leftBuffer = Buffer.from(left, 'hex');
  const rightBuffer = Buffer.from(right, 'hex');
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

router.post('/auth/send-otp', (req, res) => {
  const phone = String(req.body.phone || '').replace(/\D/g, '');
  const phoneHash = hashPhone(phone);
  if (!/^\d{10}$/.test(phone) || !hashesMatch(phoneHash, ADMIN_PHONE_HASH)) {
    return res.status(403).json({ error: 'This number is not authorized for admin access.' });
  }

  const existingSession = getDb().adminOtpSessions?.[ADMIN_PHONE_HASH];
  if (existingSession && Date.now() - existingSession.createdAt < 30 * 1000) {
    return res.status(429).json({ error: 'Please wait 30 seconds before requesting another OTP.' });
  }

  const otp = String(crypto.randomInt(100000, 1000000));
  updateDb((db) => {
    db.adminOtpSessions = db.adminOtpSessions || {};
    db.adminOtpSessions[ADMIN_PHONE_HASH] = {
      otpHash: hashOtp(otp),
      createdAt: Date.now(),
      attempts: 0,
    };
  });

  console.log(`Farmfura admin OTP for registered number: ${otp}`);
  res.json({ message: 'A 6-digit admin OTP was generated. Check the backend console.' });
});

router.post('/auth/verify-otp', (req, res) => {
  const phone = String(req.body.phone || '').replace(/\D/g, '');
  const otp = String(req.body.otp || '').replace(/\D/g, '');
  const phoneHash = hashPhone(phone);
  if (!/^\d{10}$/.test(phone) || !hashesMatch(phoneHash, ADMIN_PHONE_HASH)) {
    return res.status(403).json({ error: 'This number is not authorized for admin access.' });
  }

  const session = getDb().adminOtpSessions?.[ADMIN_PHONE_HASH];
  const expired = !session || Date.now() - session.createdAt > ADMIN_OTP_TTL_MS;
  const validOtp = /^\d{6}$/.test(otp)
    && session?.otpHash
    && hashesMatch(hashOtp(otp), session.otpHash);
  if (expired || !validOtp || session.attempts >= 5) {
    updateDb((db) => {
      db.adminOtpSessions = db.adminOtpSessions || {};
      if (db.adminOtpSessions[ADMIN_PHONE_HASH]) {
        db.adminOtpSessions[ADMIN_PHONE_HASH].attempts += 1;
      }
    });
    return res.status(400).json({ error: 'Invalid or expired OTP.' });
  }

  updateDb((db) => {
    delete db.adminOtpSessions[ADMIN_PHONE_HASH];
  });
  res.json({ token: signAdminToken(ADMIN_PHONE_HASH) });
});

// Buyer checkout reads this public value.
router.get('/delivery-charge', (_req, res) => {
  const db = getDb();
  const deliveryCharge = db.settings?.deliveryCharge ?? 15;
  res.json({ deliveryCharge });
});

router.use(adminAuthMiddleware);

// Helper function to merge static and custom vegetables
function getAllVegetables(db) {
  const customVegetables = db.customVegetables || [];
  const overrides = db.productOverrides || {};

  const staticWithPrices = products.map((product) => ({
    ...product,
    price: overrides[product.id],
    isCustom: false,
  }));

  const customWithPrices = customVegetables.map((veg) => ({
    ...veg,
    price: overrides[veg.id],
    isCustom: true,
  }));

  return [...staticWithPrices, ...customWithPrices];
}

router.get('/summary', (_req, res) => {
  const db = getDb();
  const pendingOrders = db.pendingOrders || [];
  const customVegetables = db.customVegetables || [];
  const totalProducts = products.length + customVegetables.length;
  
  res.json({
    pendingOrdersCount: pendingOrders.filter((order) => order.status?.toLowerCase() === 'pending').length,
    totalProducts,
    totalOrders: (db.orders || []).length,
  });
});

router.get('/products', (_req, res) => {
  const db = getDb();
  const allVegetables = getAllVegetables(db);
  res.json(allVegetables);
});

router.put('/products/:id', (req, res) => {
  const productId = Number(req.params.id);
  const price = Number(req.body.price);
  if (!productId || isNaN(price) || price <= 0) {
    return res.status(400).json({ error: 'Invalid product or price value.' });
  }
  const db = getDb();
  const product = [...products, ...(db.customVegetables || [])].find((p) => p.id === productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  updateDb((db) => {
    db.productOverrides = db.productOverrides || {};
    db.productOverrides[productId] = price;
  });

  res.json({ id: productId, price });
});

router.get('/orders', (_req, res) => {
  const db = getDb();
  res.json(db.pendingOrders || []);
});

router.patch('/orders/:id/dispatch', (req, res) => {
  const orderId = req.params.id;
  let updated = false;

  updateDb((db) => {
    db.pendingOrders = db.pendingOrders || [];
    const pendingOrder = db.pendingOrders.find((order) => order.id === orderId);
    if (pendingOrder) {
      pendingOrder.status = 'Dispatched';
      updated = true;
    }
    db.orders = db.orders || [];
    const masterOrder = db.orders.find((order) => order.id === orderId);
    if (masterOrder) {
      masterOrder.status = 'Dispatched';
    }
  });

  if (!updated) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  res.json({ success: true });
});

router.delete('/orders/dispatched', (_req, res) => {
  updateDb((db) => {
    db.pendingOrders = (db.pendingOrders || []).filter(
      (order) => order.status?.toLowerCase() === 'pending'
    );
  });
  res.json({ success: true });
});

// ===== Vegetable Management =====

router.get('/categories', (_req, res) => {
  res.json(categories);
});

router.post('/vegetables', (req, res) => {
  const { name, category, unit, image, names } = req.body;

  // Validation
  if (!name?.trim() || !category || !unit || !image?.trim()) {
    return res.status(400).json({ error: 'Name, category, unit, and image are required.' });
  }

  if (!names?.en || !names?.kn || !names?.hi) {
    return res.status(400).json({ error: 'Multilingual names (EN, KN, HI) are required.' });
  }

  const validCategories = categories.filter((c) => c.id !== 'all').map((c) => c.id);
  if (!validCategories.includes(category)) {
    return res.status(400).json({ error: `Invalid category. Must be one of: ${validCategories.join(', ')}` });
  }

  const validUnits = ['kg', 'bundle', 'piece', 'pack'];
  if (!validUnits.includes(unit)) {
    return res.status(400).json({ error: `Invalid unit. Must be one of: ${validUnits.join(', ')}` });
  }

  const newVegetable = {
    id: Math.max(...products.map((p) => p.id), ...(getDb().customVegetables || []).map((v) => v.id), 0) + 1,
    name: name.trim(),
    category,
    unit,
    image: image.trim(),
    names: {
      en: names.en.trim(),
      kn: names.kn.trim(),
      hi: names.hi.trim(),
    },
  };

  updateDb((db) => {
    db.customVegetables = db.customVegetables || [];
    db.customVegetables.push(newVegetable);
  });

  res.status(201).json(newVegetable);
});

router.delete('/vegetables/:id', (req, res) => {
  const vegId = Number(req.params.id);
  const db = getDb();
  const customVegetables = db.customVegetables || [];
  const vegetableIndex = customVegetables.findIndex((v) => v.id === vegId);

  if (vegetableIndex === -1) {
    return res.status(404).json({ error: 'Custom vegetable not found.' });
  }

  updateDb((db) => {
    db.customVegetables.splice(vegetableIndex, 1);
    // Also remove price override if exists
    if (db.productOverrides && db.productOverrides[vegId]) {
      delete db.productOverrides[vegId];
    }
  });

  res.json({ success: true, message: 'Vegetable deleted.' });
});

// ===== Delivery Charge Management =====

router.put('/delivery-charge', (req, res) => {
  const charge = Number(req.body.deliveryCharge);
  if (isNaN(charge) || charge < 0) {
    return res.status(400).json({ error: 'Delivery charge must be a non-negative number.' });
  }

  updateDb((db) => {
    db.settings = db.settings || {};
    db.settings.deliveryCharge = charge;
  });

  res.json({ deliveryCharge: charge, success: true });
});

export default router;
