import { Router } from 'express';
import { getDb, updateDb } from '../config/db.js';
import { products } from '../constants/products.js';

const router = Router();

router.get('/summary', (_req, res) => {
  const db = getDb();
  const pendingOrders = db.pendingOrders || [];
  res.json({
    pendingOrdersCount: pendingOrders.filter((order) => order.status?.toLowerCase() === 'pending').length,
    totalProducts: products.length,
    totalOrders: (db.orders || []).length,
  });
});

router.get('/products', (_req, res) => {
  const db = getDb();
  const overrides = db.productOverrides || {};
  const mergedProducts = products.map((product) => ({
    ...product,
    price: overrides[product.id] != null ? overrides[product.id] : product.price,
  }));
  res.json(mergedProducts);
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

export default router;
