import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';

const createAdmin = async () => {
  try {
    await connectDB();

    const name = process.env.ADMIN_NAME || 'Admin User';
    const email = process.env.ADMIN_EMAIL || 'admin@kyptronix.com';
    const password = process.env.ADMIN_PASSWORD || 'Admin@123456';

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      if (existing.role !== 'admin') {
        existing.role = 'admin';
        await existing.save();
        console.log(`Updated existing user (${email}) to admin role.`);
      } else {
        console.log(`Admin user (${email}) already exists.`);
      }
      await mongoose.connection.close();
      process.exit(0);
    }

    await User.create({
      name,
      email,
      password,
      role: 'admin',
    });

    console.log(`Admin user created successfully: ${email}`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error.message);
    process.exit(1);
  }
};

createAdmin();
