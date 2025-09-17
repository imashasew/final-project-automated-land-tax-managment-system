require('dotenv').config({ path: '../.env.local' });
const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://lahirusuwahas8:lahirusuwahas8@cluster0.sfi3l.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const MONGODB_DB = process.env.MONGODB_DB || "land_tax_system";

async function seed() {
  const client = new MongoClient(MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
  });

  try {
    console.log('Connecting to MongoDB Atlas...');
    await client.connect();
    const db = client.db(MONGODB_DB);
    await db.admin().ping();
    console.log('✅ Database ping successful');

    // Wipe and reseed deterministically
    await db.collection('users').deleteMany({});
    await db.collection('taxpayers').deleteMany({});
    await db.collection('land_records').deleteMany({});
    await db.collection('tax_calculations').deleteMany({});

    const users = [
      { username: '199012345678', password: 'password123', role: 'taxpayer', name: 'Nimal Rajapaksa' },
      { username: '198567890123', password: 'password123', role: 'taxpayer', name: 'Sita Wickramasinghe' },
      { username: '200066300494', password: 'imasha', role: 'taxpayer', name: 'Imasha Ariyasingha' }
  
    ];
    await db.collection('users').insertMany(users);

    const taxpayers = [
      { nic: '199012345678', name: 'Nimal Rajapaksa', address: '123 Galle Road, Colombo 03', phone: '+94771111111', email: 'nimal@email.com', registeredDate: new Date('2024-01-15'), status: 'active' },
      { nic: '198567890123', name: 'Sita Wickramasinghe', address: '456 Kandy Road, kaduwela', phone: '+94772222222', email: 'sita@email.com', registeredDate: new Date('2024-02-20'), status: 'active' },
      { nic: '200066300494', name: 'Imasha Ariyasingha', address: 'mmalabe, Kandy', phone: '+94772222222', email: 'imasha@email.com', registeredDate: new Date('2024-02-20'), status: 'active' }
    
    ];
    await db.collection('taxpayers').insertMany(taxpayers);

    // Multiple lands for each NIC across RES/COM/AGR
    const landRecords = [
      // Nimal: 3 lands
      { taxpayerId: '199012345678', titleNumber: 'COL/2024/001', location: 'Colombo Urban', zone: 'urban', landValue: 10000000, extent: 20, usage: 'COM', zoneRate: 0.023, perchRate: 500, exemptions: 0, lastUpdated: new Date() },
      { taxpayerId: '199012345678', titleNumber: 'KUR/2024/003', location: 'Kurunegala Rural', zone: 'rural', landValue: 2500000, extent: 40, usage: 'AGR', zoneRate: 0.015, perchRate: 200, exemptions: 0, lastUpdated: new Date() },
      { taxpayerId: '199012345678', titleNumber: 'GAL/2024/005', location: 'Galle Coastal', zone: 'coastal', landValue: 4200000, extent: 18, usage: 'RES', zoneRate: 0.020, perchRate: 400, exemptions: 0, lastUpdated: new Date() },
      // Sita: 2 lands
      { taxpayerId: '198567890123', titleNumber: 'KDY/2024/002', location: 'Kandy Suburban', zone: 'suburban', landValue: 5000000, extent: 35, usage: 'COM', zoneRate: 0.018, perchRate: 300, exemptions: 0, lastUpdated: new Date() },
      { taxpayerId: '198567890123', titleNumber: 'COL/2024/006', location: 'Colombo Urban', zone: 'urban', landValue: 6500000, extent: 22, usage: 'RES', zoneRate: 0.023, perchRate: 500, exemptions: 0, lastUpdated: new Date() },
      
    
      { taxpayerId: '200066300494', titleNumber: 'KDY/2024/002', location: 'Gamapaha Suburban', zone: 'suburban', landValue: 5000000, extent: 35, usage: 'COM', zoneRate: 0.018, perchRate: 300, exemptions: 0, lastUpdated: new Date() },
      { taxpayerId: '200066300494', titleNumber: 'COL/2024/006', location: 'Colombo Urban', zone: 'urban', landValue: 6500000, extent: 22, usage: 'RES', zoneRate: 0.023, perchRate: 500, exemptions: 0, lastUpdated: new Date() }
    
    ];
    await db.collection('land_records').insertMany(landRecords);

    console.log('🎉 Seeded users, taxpayers, and multiple land_records');
  } catch (error) {
    console.error('❌ Seeding error:', error.message || error);
  } finally {
    await client.close();
  }
}

seed(); 