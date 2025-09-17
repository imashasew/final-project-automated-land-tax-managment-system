require('dotenv').config({ path: '../.env.local' });
const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://lahirusuwahas8:lahirusuwahas8@cluster0.sfi3l.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const MONGODB_DB = process.env.MONGODB_DB || "land_tax_system";

(async function run(){
  const client = new MongoClient(MONGODB_URI);
  try {
    await client.connect();
    const db = client.db(MONGODB_DB);

    const nic = process.argv[2] || '199012345678';
    const existing = await db.collection('land_records').findOne({ taxpayerId: nic, usage: 'AGR' });
    if (existing) {
      console.log('AGR land already exists for NIC', nic, '->', existing.titleNumber);
      return;
    }

    const doc = {
      taxpayerId: nic,
      titleNumber: 'AGR/' + Date.now(),
      location: 'Kurunegala Rural',
      zone: 'rural',
      landValue: 2500000,
      extent: 40,
      usage: 'AGR',
      zoneRate: 0.015,
      perchRate: 200,
      exemptions: 0,
      lastUpdated: new Date(),
    };
    await db.collection('land_records').insertOne(doc);
    console.log('Inserted AGR land record for', nic, 'title:', doc.titleNumber);
  } catch (e) {
    console.error('Failed to insert AGR land:', e.message || e);
  } finally {
    await client.close();
  }
})(); 