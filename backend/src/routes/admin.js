import { Router } from 'express';
import { getDb, updateDb } from '../config/db.js';
import { products, categories } from '../constants/products.js';

const router = Router();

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
  const product = products.find((p) => p.id === productId);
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

export default router;
