require('dotenv').config({ path: '../.env.local' });
const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://lahirusuwahas8:lahirusuwahas8@cluster0.sfi3l.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const MONGODB_DB = process.env.MONGODB_DB || "land_tax_system";

const demoUsers = [
  { username: "199012345678", password: "password123" },
  { username: "198567890123", password: "password123" },
  { username: "200066300494", password: "imasha" }

];

async function seed() {
  const client = new MongoClient(MONGODB_URI);
  try {
    await client.connect();
    const db = client.db(MONGODB_DB);

    // Remove existing users and insert demo users
    await db.collection('users').deleteMany({});
    await db.collection('users').insertMany(demoUsers);
    console.log('Inserted demo users:', demoUsers);
  } catch (err) {
    console.error('Seeding failed:', err);
  } finally {
    await client.close();
  }
    
}


seed();