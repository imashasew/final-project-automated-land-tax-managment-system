require('dotenv').config({ path: '../.env.local' });
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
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

      console.log('Exposing routes: /api/login, /api/lands, /api/land-records, /api/taxpayer, /api/tax-calculations, /api/contact, /api/branches, /api/forgot-password, /api/reset-password, /api/verify-reset-token');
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

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
    const contactCollection = db.collection('contacts');
    await contactCollection.insertOne({ name, email, message, date: new Date() });
    res.status(201).json({ message: 'Contact form submitted successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit contact form.' });
  }
});

// ✅ POST: Save contact form submission
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
    const contactCollection = db.collection('contacts');
    await contactCollection.insertOne({ name, email, message, date: new Date() });
    res.status(201).json({ message: 'Contact form submitted successfully.' });
  } catch (error) {
    console.error('Error inserting contact:', error);
    res.status(500).json({ error: 'Failed to submit contact form.' });
  }
});
app.put('/api/contact/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const contactCollection = db.collection('contacts');
    const result = await contactCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { name, email, message, updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Contact not found.' });
    }

    res.json({ message: 'Contact updated successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update contact.' });
  }
});

// ✅ Delete a contact by ID
app.delete('/api/contact/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const contactCollection = db.collection('contacts');
    const result = await contactCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Contact not found.' });
    }

    res.json({ message: 'Contact deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete contact.' });
  }
});

// ✅ GET: Fetch all contact submissions
app.get('/api/contact', async (req, res) => {
  try {
    const contactCollection = db.collection('contacts');
    const contacts = await contactCollection.find().sort({ date: -1 }).toArray();
    res.status(200).json({ contacts });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ error: 'Failed to fetch contacts.' });
  }
});

const demoBranches = [
  {
    id: 1,
    name: 'Colombo Branch',
    address: 'No 1200/6, Mihikatha Medura, Rajamalwatta Road, Battaramulla',
    phone: '+94 11 279 7400',
    email: 'colombo@landtax.lk',
  },
  {
    id: 2,
    name: 'Gampaha Branch',
    address: 'No 45, Main Street, Gampaha',
    phone: '+94 33 222 1234',
    email: 'gampaha@landtax.lk',
  },
  {
    id: 3,
    name: 'Kalutara Branch',
    address: 'No 78, Riverside Road, Kalutara',
    phone: '+94 34 223 5678',
    email: 'kalutara@landtax.lk',
  },
];



MongoClient.connect(MONGODB_URI, { useUnifiedTopology: true })
  .then(async client => {
    db = client.db(MONGODB_DB);
  
    const count = await db.collection('branches').countDocuments();
    if (count === 0) {
      await db.collection('branches').insertMany(demoBranches);
      console.log('Inserted demo branches data into MongoDB');
    }
    app.listen(PORT, () => {
      console.log('MongoDB connected successfully');
      console.log(`Branches backend running on port ${PORT}`);
    });
  })
  .catch(err => console.error('Failed to connect to MongoDB', err));

app.get('/api/branches', async (req, res) => {
  try {
    const { q } = req.query;
    const collection = db.collection('branches');
    let query = {};
    if (q) {
      const search = q.toLowerCase();
      query = {
        $or: [
          { id: { $regex: search, $options: 'i' } },
          { name: { $regex: search, $options: 'i' } },
          { address: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      };
    }
    const branches = await collection.find(query).toArray();
    res.json(branches);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch branches.' });
  }
});
app.post('/api/branches', async (req, res) => {
  try {
    const { id, name, address, phone, email } = req.body;

    // Validation
    if (!id || !name || !address || !phone) {
      return res.status(400).json({ error: 'ID, name, address, and phone are required.' });
    }

    const collection = db.collection('branches');

    // Insert new branch with timestamps
    const doc = {
      id,
      name,
      address,
      phone,
      email: email || null,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await collection.insertOne(doc);

    res.status(201).json({
      success: true,
      message: 'Branch added successfully.',
      branch: { _id: result.insertedId, ...doc },
      id: result.insertedId.toString()
    });

  } catch (error) {
    console.error('Error adding branch:', error);
    res.status(500).json({ error: 'Failed to add branch.' });
  }
});


app.put('/api/branches/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address,phone } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid branch ID.' });
    }

    if (!name && !address && !phone) {
      return res.status(400).json({ error: 'At least one field (name or address) is required to update.' });
    }

    const collection = db.collection('branches');

    const updateDoc = {
      $set: {
        ...(id && { id }),
        ...(name && { name }),
        ...(address && { address }),
        ...(phone && { phone }),
        updatedAt: new Date()
      }
    };

    const result = await collection.updateOne({ _id: new ObjectId(id) }, updateDoc);

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Branch not found.' });
    }

    res.json({ success: true, message: 'Branch updated successfully.' });

  } catch (error) {
    console.error('Error updating branch:', error);
    res.status(500).json({ error: 'Failed to update branch.' });
  }
});
app.delete('/api/branches/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid branch ID.' });
    }

    const collection = db.collection('branches');
    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Branch not found.' });
    }

    res.json({ success: true, message: 'Branch deleted successfully.' });

  } catch (error) {
    console.error('Error deleting branch:', error);
    res.status(500).json({ error: 'Failed to delete branch.' });
  }
});

// ==================== FORGOT PASSWORD ENDPOINTS ====================

// POST: Forgot password - send reset instructions
app.post('/api/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email address is required.' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    // Check if user exists with this email
    const user = await db.collection('users').findOne({ email: email });
    
    if (!user) {
      // For security, don't reveal if email exists or not
      return res.status(200).json({ 
        success: true, 
        message: 'If an account with this email exists, password reset instructions have been sent.' 
      });
    }

    // Generate reset token (in production, use crypto.randomBytes)
    const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const resetExpires = new Date(Date.now() + 3600000); // 1 hour from now

    // Store reset token in database
    await db.collection('password_resets').insertOne({
      email: email,
      token: resetToken,
      expires: resetExpires,
      used: false,
      createdAt: new Date()
    });

    // In production, you would send an actual email here
    // For demo purposes, we'll just log the reset link
    const resetLink = `http://localhost:3000/reset-password?token=${resetToken}`;
    console.log(`Password reset link for ${email}: ${resetLink}`);

    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    res.status(200).json({ 
      success: true, 
      message: 'Password reset instructions have been sent to your email address.',
      // In development, include the reset link for testing
      resetLink: process.env.NODE_ENV === 'development' ? resetLink : undefined
    });

  } catch (error) {
    console.error('Error processing forgot password:', error);
    res.status(500).json({ error: 'Failed to process password reset request.' });
  }
});

// POST: Reset password with token
app.post('/api/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    
    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    // Find valid reset token
    const resetRecord = await db.collection('password_resets').findOne({
      token: token,
      used: false,
      expires: { $gt: new Date() }
    });

    if (!resetRecord) {
      return res.status(400).json({ error: 'Invalid or expired reset token.' });
    }

    // Update user password
    const result = await db.collection('users').updateOne(
      { email: resetRecord.email },
      { $set: { password: newPassword } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Mark reset token as used
    await db.collection('password_resets').updateOne(
      { _id: resetRecord._id },
      { $set: { used: true, usedAt: new Date() } }
    );

    res.status(200).json({ 
      success: true, 
      message: 'Password has been reset successfully.' 
    });

  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ error: 'Failed to reset password.' });
  }
});

// GET: Verify reset token
app.get('/api/verify-reset-token', async (req, res) => {
  try {
    const { token } = req.query;
    
    if (!token) {
      return res.status(400).json({ error: 'Token is required.' });
    }

    const resetRecord = await db.collection('password_resets').findOne({
      token: token,
      used: false,
      expires: { $gt: new Date() }
    });

    if (!resetRecord) {
      return res.status(400).json({ error: 'Invalid or expired reset token.' });
    }

    res.status(200).json({ 
      success: true, 
      message: 'Token is valid.',
      email: resetRecord.email
    });

  } catch (error) {
    console.error('Error verifying reset token:', error);
    res.status(500).json({ error: 'Failed to verify reset token.' });
  }
});

