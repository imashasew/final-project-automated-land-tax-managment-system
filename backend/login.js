require('dotenv').config({ path: '../.env.local' });
const express = require('express');
const { MongoClient } = require('mongodb');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5001;

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://lahirusuwahas8:lahirusuwahas8@cluster0.sfi3l.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const MONGODB_DB = process.env.MONGODB_DB || "land_tax_system";

app.use(cors());
app.use(express.json());

let db; 

MongoClient.connect(MONGODB_URI, { /* useUnifiedTopology deprecated in v4 */ })
  .then(client => {
    db = client.db(MONGODB_DB);
    app.listen(PORT, () => {
      console.log('MongoDB connected successfully');
      console.log(`Server running on port ${PORT}`);
      console.log('Exposing routes: /api/login, /api/lands, /api/land-records, /api/taxpayer, /api/tax-calculations');
    });
  })
  .catch(err => console.error('Failed to connect to MongoDB', err));

// Simple health
app.get('/health', (req, res) => res.json({ ok: true }));

// List routes (debug)
app.get('/__routes', (req, res) => {
  const routes = [];
  app._router.stack.forEach((m) => {
    if (m.route && m.route.path) {
      const methods = Object.keys(m.route.methods).join(',');
      routes.push({ path: m.route.path, methods });
    }
  });
  res.json(routes);
});

// Login endpoint
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required.' });
  }
  try {
    const user = await db.collection('users').findOne({ username, password });
    if (user) {
      res.json({ success: true, message: 'Login successful.' });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Login failed.' });
  }
});
// GET: Fetch all users
app.get('/api/login', async (req, res) => {
  try {
    const users = await db.collection('users')
      .find({}, { projection: { password: 0 } }) // 🔒 exclude password field
      .toArray();

    res.status(200).json({ success: true, users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch users.' });
  }
});


// Fetch simple lands by ownerNic (legacy)
app.get('/api/lands', async (req, res) => {
  try {
    const nic = req.query.nic;
    if (!nic) {
      return res.status(400).json({ error: 'nic query param required' });
    }
    const lands = await db.collection('lands').find({ ownerNic: nic }).project({ _id: 0 }).toArray();
    res.json({ lands });
  } catch (error) {
    console.error('Failed to fetch lands', error);
    res.status(500).json({ error: 'Failed to fetch lands' });
  }
});

// Fetch land_records by NIC and include fields needed for tax calculation
app.get('/api/land-records', async (req, res) => {
  try {
    const nic = req.query.nic;
    if (!nic) {
      return res.status(400).json({ error: 'nic query param required' });
    }
    const records = await db.collection('land_records')
      .find({ taxpayerId: nic })
      .project({ _id: 0 })
      .toArray();
    res.json({ records });
  } catch (error) {
    console.error('Failed to fetch land records', error);
    res.status(500).json({ error: 'Failed to fetch land records' });
  }
});

// Fetch taxpayer details by NIC
app.get('/api/taxpayer', async (req, res) => {
  try {
    const nic = req.query.nic;
    if (!nic) {
      return res.status(400).json({ error: 'nic query param required' });
    }
    const taxpayer = await db.collection('taxpayers').findOne({ nic }, { projection: { _id: 0 } });
    if (!taxpayer) return res.status(404).json({ error: 'Taxpayer not found' });
    res.json({ taxpayer });
  } catch (error) {
    console.error('Failed to fetch taxpayer', error);
    res.status(500).json({ error: 'Failed to fetch taxpayer' });
  }
});

// Save a tax calculation
app.post('/api/tax-calculations', async (req, res) => {
  try {
    const { taxpayerId, titleNumber, assessedValue, zoneRate, extent, perchRate, exemptions, calculatedTax, taxYear, calculatedBy } = req.body || {};
    if (!taxpayerId || !titleNumber) return res.status(400).json({ error: 'taxpayerId and titleNumber are required' });
    const doc = {
      taxpayerId,
      titleNumber,
      assessedValue: Number(assessedValue) || 0,
      zoneRate: Number(zoneRate) || 0,
      extent: Number(extent) || 0,
      perchRate: Number(perchRate) || 0,
      exemptions: Number(exemptions) || 0,
      calculatedTax: Number(calculatedTax) || 0,
      taxYear: Number(taxYear) || new Date().getFullYear(),
      status: 'calculated',
      calculatedBy: calculatedBy || 'user-portal',
      calculatedDate: new Date(),
    };
    await db.collection('tax_calculations').insertOne(doc);
    res.json({ success: true });
  } catch (error) {
    console.error('Failed to save tax calculation', error);
    res.status(500).json({ error: 'Failed to save tax calculation' });
  }
});

// Get latest tax calculation(s) for NIC
app.get('/api/tax-calculations', async (req, res) => {
  try {
    const nic = req.query.nic;
    const titleNumber = req.query.titleNumber;
    if (!nic) return res.status(400).json({ error: 'nic query param required' });
    const query = { taxpayerId: nic };
    if (titleNumber) query.titleNumber = titleNumber;
    const docs = await db.collection('tax_calculations')
      .find(query)
      .sort({ calculatedDate: -1 })
      .limit(5)
      .project({ _id: 0 })
      .toArray();
    res.json({ calculations: docs });
  } catch (error) {
    console.error('Failed to fetch tax calculations', error);
    res.status(500).json({ error: 'Failed to fetch tax calculations' });
  }
});