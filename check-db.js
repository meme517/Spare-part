import mongoose from 'mongoose';

const MONGODB_URI = 'mongodb://localhost:27017/SIMS';

async function checkDB() {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('✅ Connected to MongoDB:', MONGODB_URI);

    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('\n📂 Collections in SIMS database:');
    if (collections.length === 0) {
      console.log('   (No collections found)');
    } else {
      collections.forEach(c => console.log('   - ' + c.name));
    }

    // Show counts for each collection
    for (const col of collections) {
      const count = await mongoose.connection.db.collection(col.name).countDocuments();
      console.log(`      Documents: ${count}`);
    }

    await mongoose.disconnect();
    console.log('\n✅ Disconnected successfully');
  } catch (err) {
    console.error('❌ MongoDB not accessible:', err.message);
    console.log('\n⚠️ Is MongoDB running?');
    console.log('   To start MongoDB on Windows:');
    console.log('   1. Open Command Prompt as Administrator');
    console.log('   2. Run: net start MongoDB');
    console.log('   Or check Services and start MongoDB Server');
  }
}

checkDB();

