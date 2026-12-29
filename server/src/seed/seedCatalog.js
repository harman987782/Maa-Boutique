import '../config/bootstrap.js';
import mongoose from 'mongoose';
import { connectDatabase, dbStatus } from '../config/db.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import User from '../models/User.js';
import { initialCategories, initialProducts, initialCoupons } from './seedData.js';

async function runSeed() {
  const connected = await connectDatabase();
  if (!connected || dbStatus.mode !== 'mongodb') {
    console.error('[SEED] Could not connect to MongoDB. Aborting seed.');
    process.exit(1);
  }

  console.log(`[SEED] Upserting ${initialCategories.length} categories...`);
  for (const cat of initialCategories) {
    await Category.updateOne({ slug: cat.slug }, { $setOnInsert: cat }, { upsert: true });
  }

  console.log(`[SEED] Upserting ${initialProducts.length} products (preserving existing records)...`);
  for (const prod of initialProducts) {
    await Product.updateOne({ slug: prod.slug }, { $setOnInsert: prod }, { upsert: true });
  }

  console.log(`[SEED] Upserting ${initialCoupons.length} coupons...`);
  for (const coupon of initialCoupons) {
    await Coupon.updateOne({ code: coupon.code }, { $setOnInsert: coupon }, { upsert: true });
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@maaboutique.com').toLowerCase();
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: 'Ananya Sharma (Atelier Director)',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      role: 'admin',
      phone: '+91 98201 44510',
    });
  }

  const existingCustomer = await User.findOne({ email: 'riya@example.com' });
  if (!existingCustomer) {
    await User.create({
      name: 'Riya Kapoor',
      email: 'riya@example.com',
      password: 'Customer@123',
      role: 'customer',
      phone: '+91 98112 33094',
      addresses: [
        {
          label: 'Home',
          fullName: 'Riya Kapoor',
          phone: '+91 98112 33094',
          street: '28B Jor Bagh Lane',
          city: 'New Delhi',
          state: 'Delhi',
          postalCode: '110003',
          country: 'India',
          isDefault: true,
        },
      ],
    });
  }

  console.log('[SEED] Idempotent seed complete!');
  await mongoose.disconnect();
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('[SEED] Failed:', err.message);
  process.exit(1);
});
