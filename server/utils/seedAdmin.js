require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const { ROLES } = require('./constants');

/**
 * Run with: npm run seed:admin
 * Creates the single Super Admin account from .env values if one doesn't
 * already exist. Safe to run multiple times (idempotent).
 */
const seedAdmin = async () => {
  await connectDB();

  const email = process.env.SUPER_ADMIN_EMAIL;
  const existing = await User.findOne({ email });

  if (existing) {
    console.log(`[Seed] Super admin already exists: ${email}`);
    return process.exit(0);
  }

  await User.create({
    name: process.env.SUPER_ADMIN_NAME || 'Super Admin',
    email,
    password: process.env.SUPER_ADMIN_PASSWORD,
    role: ROLES.SUPER_ADMIN,
    isEmailVerified: true,
    isActive: true,
  });

  console.log(`[Seed] Super admin created: ${email}`);
  process.exit(0);
};

seedAdmin().catch((err) => {
  console.error('[Seed] Failed to seed super admin:', err);
  mongoose.connection.close();
  process.exit(1);
});
