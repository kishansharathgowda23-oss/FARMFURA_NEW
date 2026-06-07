import { Router } from 'express';
import crypto from 'crypto';
import ExcelJS from 'exceljs';
import { getDb, updateDb } from '../config/db.js';
import { isMongoEnabled } from '../config/mongo.js';
import { products, categories } from '../constants/products.js';
import { adminAuthMiddleware, signAdminToken } from '../middleware/auth.js';
import Order from '../models/Order.js';

const router = Router();
const ADMIN_PHONE_PEPPER = process.env.ADMIN_PHONE_PEPPER
  || 'farmfura-admin-phone-pepper-v1';
const ADMIN_PHONE_HASH = process.env.ADMIN_PHONE_HASH
  || '80f0285cea1d1b8e107a11a01ab7a991e73f92ca0b1d648dc0cb9f36426473c9';
const ADMIN_OTP_TTL_MS = 5 * 60 * 1000;
const ORDER_STATUSES = ['Pending', 'Accepted', 'Packed', 'Out For Delivery', 'Delivered', 'Cancelled', 'Dispatched'];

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

router.get('/summary', async (_req, res) => {
  const db = getDb();
  const orders = isMongoEnabled()
    ? await Order.find().lean()
    : db.orders || [];
  const pendingOrders = isMongoEnabled()
    ? orders.filter((order) => !['delivered', 'cancelled', 'dispatched'].includes(order.status?.toLowerCase()))
    : db.pendingOrders || [];
  const customVegetables = db.customVegetables || [];
  const totalProducts = products.length + customVegetables.length;
  const completedOrders = orders.filter((order) => ['delivered', 'dispatched'].includes(order.status?.toLowerCase()));
  const totalRevenue = completedOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  
  res.json({
    pendingOrdersCount: pendingOrders.filter((order) => order.status?.toLowerCase() === 'pending').length,
    totalProducts,
    totalOrders: orders.length,
    completedOrdersCount: completedOrders.length,
    totalRevenue,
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

router.patch('/orders/:id/status', (req, res) => {
  const orderId = req.params.id;
  const status = String(req.body.status || '').trim();
  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${ORDER_STATUSES.join(', ')}` });
  }

  let updatedOrder = null;
  updateDb((db) => {
    db.pendingOrders = db.pendingOrders || [];
    db.orders = db.orders || [];

    const pendingOrder = db.pendingOrders.find((order) => order.id === orderId);
    if (pendingOrder) {
      pendingOrder.status = status;
      updatedOrder = pendingOrder;
    }

    const masterOrder = db.orders.find((order) => order.id === orderId);
    if (masterOrder) {
      masterOrder.status = status;
      updatedOrder = masterOrder;
    }

    if (['Delivered', 'Cancelled', 'Dispatched'].includes(status)) {
      db.pendingOrders = db.pendingOrders.filter((order) => order.id !== orderId);
    }
  });

  if (!updatedOrder) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  if (isMongoEnabled()) {
    Order.updateOne({ legacyId: orderId }, { $set: { status } }).catch((error) => {
      console.error('MongoDB order status mirror failed:', error.message);
    });
  }
  return res.json(updatedOrder);
});

router.get('/orders/export', async (_req, res) => {
  const orders = isMongoEnabled()
    ? (await Order.find().sort({ createdAt: -1 }).lean()).map((order) => ({
        id: order.legacyId,
        customer: order.customer,
        phone: order.phone,
        items: order.items,
        total: order.total,
        status: order.status,
        timestamp: order.createdAt ? new Date(order.createdAt).getTime() : null,
      }))
    : getDb().orders || [];
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Orders');

  sheet.columns = [
    { header: 'Order ID', key: 'id', width: 16 },
    { header: 'Buyer Name', key: 'buyerName', width: 24 },
    { header: 'Phone', key: 'phone', width: 16 },
    { header: 'Vegetable', key: 'vegetable', width: 28 },
    { header: 'Quantity', key: 'quantity', width: 14 },
    { header: 'Total', key: 'total', width: 12 },
    { header: 'Status', key: 'status', width: 18 },
    { header: 'Date', key: 'date', width: 24 },
  ];

  orders.forEach((order) => {
    const items = Array.isArray(order.items) && order.items.length ? order.items : [{ name: 'N/A', quantity: '' }];
    items.forEach((item) => {
      sheet.addRow({
        id: order.id,
        buyerName: order.customer || order.address?.name || 'Buyer',
        phone: order.phone || '',
        vegetable: item.name || 'N/A',
        quantity: item.quantity || '',
        total: Number(order.total || 0),
        status: order.status || 'Pending',
        date: order.timestamp ? new Date(order.timestamp).toLocaleString() : '',
      });
    });
  });

  sheet.getRow(1).font = { bold: true };
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="farmfura-orders.xlsx"');
  await workbook.xlsx.write(res);
  res.end();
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
