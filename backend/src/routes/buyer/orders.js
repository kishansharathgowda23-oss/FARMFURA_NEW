import { Router } from 'express';
import { bikeCarriers, DELIVERY_FEE } from '../../constants/products.js';
import { authMiddleware } from '../../middleware/auth.js';
import { getDb, getUser, updateDb } from '../../config/db.js';

const router = Router();
router.use(authMiddleware);

router.get('/', (req, res) => {
  const orders = getDb().orders.filter((o) => o.phone === req.user.phone);
  res.json(orders);
});

router.post('/', (req, res) => {
  const { items, addressId, deliverySlot, paymentMethod, liveLocation } = req.body;
  if (!items?.length) {
    return res.status(400).json({ error: 'Cart is empty.' });
  }
  const user = getUser(req.user.phone);
  const address = user?.addresses?.find((a) => a.id === Number(addressId));
  if (!address && !liveLocation) {
    return res.status(400).json({ error: 'Please add and select a shipping address.' });
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal + DELIVERY_FEE;
  const orderId = `#FF${Date.now().toString().slice(-4)}`;

  const order = {
    id: orderId,
    phone: req.user.phone,
    customer: address?.name || user?.name || 'Valued Customer',
    timestamp: Date.now(),
    items,
    subtotal,
    deliveryFee: DELIVERY_FEE,
    total,
    status: 'Pending',
    deliverySlot: deliverySlot || 'morning',
    paymentMethod: paymentMethod || 'cod',
    address: address || liveLocation,
  };

  updateDb((db) => {
    db.orders.unshift(order);
    db.pendingOrders.push({
      id: orderId,
      customer: order.customer,
      items: items.length,
      total,
      status: 'pending',
    });
  });

  const carrier = bikeCarriers[Math.floor(Math.random() * bikeCarriers.length)];

  res.status(201).json({
    order,
    carrier,
    deliveryStages: ['waiting', 'accepted', 'on_the_way', 'arrived'],
  });
});

router.get('/carriers', (_req, res) => {
  res.json(bikeCarriers);
});

export default router;
