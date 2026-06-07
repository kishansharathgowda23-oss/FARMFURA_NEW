import { Router } from 'express';
import { products } from '../constants/products.js';
import { authMiddleware } from '../middleware/auth.js';
import { getDb, getUser, updateDb } from '../config/db.js';

const router = Router();
router.use(authMiddleware);

router.get('/', (req, res) => {
  const orders = getDb().orders.filter((o) => o.phone === req.user.phone);
  res.json(orders);
});

router.post('/', (req, res) => {
  const { items, addressId, deliveryDate, deliverySlot, paymentMethod, paymentDetails, liveLocation } = req.body;
  if (!items?.length) {
    return res.status(400).json({ error: 'Cart is empty.' });
  }
  const user = getUser(req.user.phone);
  const address = user?.addresses?.find((a) => a.id === Number(addressId));
  if (!address && !liveLocation) {
    return res.status(400).json({ error: 'Please add and select a shipping address.' });
  }

  const db = getDb();
  const catalog = [...products, ...(db.customVegetables || [])];
  const pricedItems = items.map((item) => {
    const product = catalog.find((entry) => entry.id === Number(item.id));
    const price = db.productOverrides?.[item.id];
    if (!product || price == null) return null;
    return {
      id: product.id,
      name: product.name,
      names: product.names,
      unit: product.unit,
      image: product.image,
      price: Number(price),
      quantity: Number(item.quantity),
    };
  });
  if (pricedItems.some((item) => !item || !Number.isFinite(item.quantity) || item.quantity <= 0)) {
    return res.status(400).json({ error: 'One or more products are unavailable or do not have an admin price.' });
  }

  const deliveryFee = db.settings?.deliveryCharge ?? 15;
  const subtotal = pricedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal + deliveryFee;
  const orderId = `#FF${Date.now().toString().slice(-4)}`;
  const safePaymentDetails = paymentMethod === 'upi'
    ? { upiId: String(paymentDetails?.upiId || '').trim() }
    : paymentMethod === 'card'
      ? {
          cardLast4: String(paymentDetails?.cardLast4 || paymentDetails?.cardNumber || '').replace(/\D/g, '').slice(-4),
          cardExpiry: String(paymentDetails?.cardExpiry || '').trim(),
        }
      : {};

  const order = {
    id: orderId,
    phone: req.user.phone,
    customer: address?.name || user?.name || 'Valued Customer',
    timestamp: Date.now(),
    items: pricedItems,
    subtotal,
    deliveryFee,
    total,
    status: 'Pending',
    deliveryDate: deliveryDate || null,
    deliverySlot: deliverySlot || 'morning',
    paymentMethod: paymentMethod || 'cod',
    paymentDetails: safePaymentDetails,
    address: address || liveLocation,
  };

  updateDb((db) => {
    db.orders.unshift(order);
    db.pendingOrders.unshift({ ...order });
  });

  res.status(201).json({
    order,
  });
});

export default router;
