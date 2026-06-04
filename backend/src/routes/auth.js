import { Router } from 'express';
import { DEMO_OTP } from '../constants/products.js';
import { signToken } from '../middleware/auth.js';
import { getDb, getUser, saveUser, updateDb } from '../config/db.js';

const router = Router();

router.post('/send-otp', (req, res) => {
  const phone = String(req.body.phone || '').trim();
  if (!/^\d{10}$/.test(phone)) {
    return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
  }
  updateDb((db) => {
    db.otpSessions[phone] = { otp: DEMO_OTP, createdAt: Date.now() };
  });
  res.json({
    message: `OTP sent to ${phone}`,
    demoOtp: DEMO_OTP,
  });
});

router.post('/verify-otp', (req, res) => {
  const phone = String(req.body.phone || '').trim();
  const otp = String(req.body.otp || '').trim();
  const session = getDb().otpSessions[phone];
  if (!session || session.otp !== otp) {
    return res.status(400).json({ error: 'Invalid OTP.' });
  }
  let user = getUser(phone);
  if (!user) {
    saveUser(phone, { name: 'Valued Customer', addresses: [] });
    user = getUser(phone);
  }
  updateDb((d) => {
    delete d.otpSessions[phone];
  });
  const token = signToken(phone);
  res.json({
    token,
    user: {
      phone: user.phone,
      name: user.name,
      addresses: user.addresses || [],
    },
  });
});

export default router;
