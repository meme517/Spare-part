import express from 'express';
import session from 'express-session';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createServer as createViteServer } from 'vite';
import apiRoutes from './routes/apiRoutes.js';
import { User } from './models/User.js';
import { SparePart } from './models/SparePart.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function connectDatabase() {
  let MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/SIMS';

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB:', MONGODB_URI);
    return true;
  } catch (err) {
    console.warn('⚠️ Could not connect to MongoDB:', err.message);
    console.log('🔄 Falling back to in-memory MongoDB...');

    try {
      const mongod = await MongoMemoryServer.create();
      MONGODB_URI = mongod.getUri();
      await mongoose.connect(MONGODB_URI);
      console.log('✅ Connected to In-Memory MongoDB:', MONGODB_URI);
      return true;
    } catch (memErr) {
      console.error('❌ In-Memory MongoDB also failed:', memErr.message);
      return false;
    }
  }
}

async function seedDatabase() {
  try {
    const existingAdmin = await User.findOne({ username: 'admin' });
    if (!existingAdmin) {
      const admin = new User({ username: 'admin', password: 'adminPassword123' });
      await admin.save();
      console.log('✅ Admin user created: admin / adminPassword123');
    }

    const existingParts = await SparePart.find();
    if (existingParts.length === 0) {
      const parts = [
        { name: 'Brake Pad', category: 'Braking', quantity: 50, unitprice: 15000, totalprice: 750000 },
        { name: 'Oil Filter', category: 'Engine', quantity: 100, unitprice: 5000, totalprice: 500000 },
        { name: 'Spark Plug', category: 'Ignition', quantity: 200, unitprice: 2500, totalprice: 500000 }
      ];
      await SparePart.insertMany(parts);
      console.log('✅ Sample spare parts created');
    }
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Database Connection
  const dbConnected = await connectDatabase();
  if (dbConnected) {
    await seedDatabase();
  } else {
    console.warn('⚠️ Running without database. Some features may not work.');
  }

  // Middleware
  app.use(cors({
    origin: true,
    credentials: true
  }));
  app.use(express.json());
  app.use(session({
    secret: 'tetero-nsanze-sims-secret-key-2025-high-entropy',
    resave: false,
    saveUninitialized: false,
    proxy: true,
    cookie: {
      secure: false,
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));

  // API Routes
  app.use('/api', apiRoutes);

  // Vite Integration for Frontend (only when frontend folder exists)
  const frontendPath = path.join(process.cwd(), 'frontend');
  if (process.env.NODE_ENV !== 'production' && fs.existsSync(frontendPath)) {
    const vite = await createViteServer({
      root: frontendPath,
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(process.cwd(), 'frontend', 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

startServer();
