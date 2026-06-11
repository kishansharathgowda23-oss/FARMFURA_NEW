// Quick test: verify admin phone hash and generate a sample OTP hash
// Run from project root: node testOtp.js

import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

const ADMIN_PHONE_PEPPER = process.env.ADMIN_PHONE_PEPPER || 'farmfura-admin-phone-pepper-v1';
const ADMIN_PHONE_HASH = process.env.ADMIN_PHONE_HASH || '';
const ADMIN_PHONE = process.argv[2] || '8904325948';

function hashOtp(value) {
  return crypto.createHmac('sha256', ADMIN_PHONE_PEPPER)
    .update(`admin-otp:${String(value)}`)
    .digest('hex');
}

function hashPhone(value) {
  return crypto.createHmac('sha256', ADMIN_PHONE_PEPPER)
    .update(String(value))
    .digest('hex');
}

const testOtp = String(crypto.randomInt(100000, 1000000));
const phoneHash = hashPhone(ADMIN_PHONE);

console.log('\n=== FARMFURA ADMIN TEST OTP ===');
console.log(`Admin Phone: ${ADMIN_PHONE}`);
console.log(`Phone Hash: ${phoneHash}`);
console.log(`Configured Hash: ${ADMIN_PHONE_HASH || '(not set)'}`);
console.log(`Hash Match: ${ADMIN_PHONE_HASH ? phoneHash === ADMIN_PHONE_HASH : 'unknown'}`);
console.log(`\nSample OTP: ${testOtp}`);
console.log(`OTP Hash: ${hashOtp(testOtp)}`);
console.log('\nRequest OTP via the app, then check the backend console for the live code.');
console.log('=================================\n');
