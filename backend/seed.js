import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { User } from './models/User.js';
import { SparePart } from './models/SparePart.js';
import dotenv from 'dotenv';
dotenv.config();

async function connectDatabase() {
  let MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/SIMS';

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB:', MONGODB_URI);
    return MONGODB_URI;
  } catch (err) {
    console.warn('⚠️ Could not connect to MongoDB:', err.message);
    console.log('🔄 Falling back to in-memory MongoDB...');

    try {
      const mongod = await MongoMemoryServer.create();
      MONGODB_URI = mongod.getUri();
      await mongoose.connect(MONGODB_URI);
      console.log('✅ Connected to In-Memory MongoDB:', MONGODB_URI);
      return MONGODB_URI;
    } catch (memErr) {
      console.error('❌ In-Memory MongoDB also failed:', memErr.message);
      return null;
    }
  }
}

const seed = async () => {
  try {
    const uri = await connectDatabase();
    if (!uri) {
      console.error('❌ Cannot seed without database connection');
      process.exit(1);
    }

    console.log('Planting seeds in SIMS...');

    // Clear existing
    await User.deleteMany({});
    await SparePart.deleteMany({});

    // Create Admin
    const admin = new User({
      username: 'admin',
      password: 'adminPassword123'
    });
    await admin.save();
    console.log('✅ Admin user created: admin / adminPassword123');

    // Create Sample Spare Parts
    const parts = [
      { name: 'Brake Pad', category: 'Braking', quantity: 50, unitprice: 15000, totalprice: 750000 },
      { name: 'Oil Filter', category: 'Engine', quantity: 100, unitprice: 5000, totalprice: 500000 },
      { name: 'Spark Plug', category: 'Ignition', quantity: 200, unitprice: 2500, totalprice: 500000 }
    ];
    await SparePart.insertMany(parts);
    console.log('✅ Sample spare parts created');

    console.log('🌱 Seeding complete!');
    process.exit();
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seed();
admin