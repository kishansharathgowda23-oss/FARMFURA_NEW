#!/usr/bin/env node

/**
 * Farmfura Setup Helper
 * Helps generate necessary credentials and configuration
 */

import crypto from 'crypto';
import readline from 'readline';
import fs from 'fs';
import path from 'path';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (prompt) => new Promise((resolve) => {
  rl.question(prompt, resolve);
});

async function generateAdminPhoneHash() {
  console.log('\n=== ADMIN PHONE HASH GENERATOR ===\n');
  
  const adminPhone = await question('Enter your admin phone number (10 digits): ');
  if (!/^\d{10}$/.test(adminPhone.replace(/\D/g, ''))) {
    console.error('Invalid phone number. Please enter 10 digits.');
    process.exit(1);
  }

  const pepper = await question('Enter admin phone pepper (or press Enter for default): ');
  const adminPhonePepper = pepper || 'farmfura-admin-phone-pepper-v1';
  
  const adminPhoneHash = crypto
    .createHmac('sha256', adminPhonePepper)
    .update(adminPhone.replace(/\D/g, ''))
    .digest('hex');

  console.log('\n✅ Generated Hash:');
  console.log(`ADMIN_PHONE_PEPPER=${adminPhonePepper}`);
  console.log(`ADMIN_PHONE_HASH=${adminPhoneHash}`);
  
  return { adminPhonePepper, adminPhoneHash };
}

async function generateJwtSecret() {
  console.log('\n=== JWT SECRET GENERATOR ===\n');
  
  const jwtSecret = crypto.randomBytes(32).toString('hex');
  console.log('✅ Generated JWT Secret:');
  console.log(`JWT_SECRET=${jwtSecret}`);
  
  return jwtSecret;
}

async function createEnvFile(config) {
  console.log('\n=== CREATE .env FILE ===\n');
  
  const envPath = '.env';
  
  const envContent = `# ===== SERVER CONFIGURATION =====
PORT=3001
NODE_ENV=development

# ===== JWT AUTHENTICATION =====
JWT_SECRET=${config.jwtSecret}

# ===== ADMIN LOGIN CONFIGURATION =====
ADMIN_PHONE_PEPPER=${config.adminPhonePepper}
ADMIN_PHONE_HASH=${config.adminPhoneHash}

# ===== MONGODB CONFIGURATION =====
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/farmfura
MONGO_DB_NAME=farmfura

# ===== FIREBASE ADMIN SDK CONFIGURATION =====
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"your-project"}
`;

  if (fs.existsSync(envPath)) {
    const overwrite = await question(`.env file exists. Overwrite? (y/n): `);
    if (overwrite.toLowerCase() !== 'y') {
      console.log('Skipped .env creation');
      return;
    }
  }

  fs.writeFileSync(envPath, envContent);
  console.log(`✅ Created .env file`);
}

async function main() {
  console.log('╔════════════════════════════════════╗');
  console.log('║  FARMFURA SETUP HELPER             ║');
  console.log('║  MongoDB + Firebase + Excel Setup  ║');
  console.log('╚════════════════════════════════════╝');

  try {
    const adminPhoneConfig = await generateAdminPhoneHash();
    const jwtSecret = await generateJwtSecret();
    
    const createEnv = await question('\nCreate .env file? (y/n): ');
    if (createEnv.toLowerCase() === 'y') {
      await createEnvFile({
        ...adminPhoneConfig,
        jwtSecret
      });
    }

    console.log('\n📋 NEXT STEPS:');
    console.log('1. Copy the generated values to your .env file');
    console.log('2. Add your MongoDB Atlas connection string');
    console.log('3. Add your Firebase service account JSON');
    console.log('4. Run: npm install && npm run dev');
    console.log('\n📖 Full guide: See DEPLOYMENT_GUIDE.md');

  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

main();
