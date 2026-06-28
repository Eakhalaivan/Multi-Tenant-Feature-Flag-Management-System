const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { db, initDb, hashPassword } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_123';

// Initialize DB on startup
initDb();

// JWT Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ success: false, error: 'Unauthorized' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ success: false, error: 'Forbidden' });
    req.user = user;
    next();
  });
}

function requireRole(roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Insufficient permissions' });
    }
    next();
  };
}

// ----------------------------------------------------
// API ENDPOINTS
// ----------------------------------------------------

// POST /api/auth/super-admin/login
app.post('/api/auth/super-admin/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ success: false, error: 'Email and password required' });

  const hashed = hashPassword(password);
  const user = db.prepare('SELECT id, role, org_id FROM users WHERE email = ? AND password_hash = ? AND role = ?').get(email, hashed, 'super_admin');
  
  if (!user) {
    return res.status(401).json({ success: false, error: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id, role: user.role, org_id: user.org_id }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ success: true, data: { token } });
});

// GET /api/user/orgs (Returns list of orgs for the user dropdown)
app.get('/api/user/orgs', (req, res) => {
  try {
    const orgs = db.prepare('SELECT id, name FROM organizations ORDER BY name').all();
    res.json({ success: true, data: orgs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/auth/admin/signup — body: { email, password, org_id }
app.post('/api/auth/admin/signup', (req, res) => {
  const { email, password, org_id } = req.body;
  if (!email || !password || !org_id) return res.status(400).json({ success: false, error: 'Missing fields' });

  try {
    const org = db.prepare('SELECT id FROM organizations WHERE id = ?').get(org_id);
    if (!org) return res.status(400).json({ success: false, error: 'Invalid organization ID' });

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) return res.status(409).json({ success: false, error: 'Email already exists' });

    const id = crypto.randomUUID();
    const hashed = hashPassword(password);
    db.prepare('INSERT INTO users (id, email, password_hash, role, org_id) VALUES (?, ?, ?, ?, ?)')
      .run(id, email, hashed, 'org_admin', org_id);
    
    res.json({ success: true, data: { message: 'Admin registered successfully' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/auth/admin/login
app.post('/api/auth/admin/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ success: false, error: 'Email and password required' });

  const hashed = hashPassword(password);
  const user = db.prepare('SELECT id, role, org_id FROM users WHERE email = ? AND password_hash = ? AND role = ?').get(email, hashed, 'org_admin');
  
  if (!user) {
    return res.status(401).json({ success: false, error: 'Invalid credentials' });
  }

  const org = db.prepare('SELECT name FROM organizations WHERE id = ?').get(user.org_id);

  const token = jwt.sign({ id: user.id, role: user.role, org_id: user.org_id, org_name: org.name, email }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ success: true, data: { token } });
});

// GET /api/super-admin/orgs — auth: super admin JWT
app.get('/api/super-admin/orgs', authenticateToken, requireRole(['super_admin']), (req, res) => {
  try {
    const orgs = db.prepare('SELECT * FROM organizations ORDER BY created_at DESC').all();
    res.json({ success: true, data: orgs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/super-admin/orgs — body: { name }
app.post('/api/super-admin/orgs', authenticateToken, requireRole(['super_admin']), (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ success: false, error: 'Organization name required' });

  try {
    const id = crypto.randomUUID();
    db.prepare('INSERT INTO organizations (id, name) VALUES (?, ?)').run(id, name);
    const org = db.prepare('SELECT * FROM organizations WHERE id = ?').get(id);
    res.json({ success: true, data: org });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/admin/flags — auth: org admin JWT, scoped to their org
app.get('/api/admin/flags', authenticateToken, requireRole(['org_admin']), (req, res) => {
  try {
    const flags = db.prepare('SELECT * FROM feature_flags WHERE org_id = ? ORDER BY created_at DESC').all(req.user.org_id);
    res.json({ success: true, data: flags });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/admin/flags — body: { feature_key, enabled }
app.post('/api/admin/flags', authenticateToken, requireRole(['org_admin']), (req, res) => {
  let { feature_key, enabled } = req.body;
  if (!feature_key) return res.status(400).json({ success: false, error: 'Feature key required' });

  feature_key = feature_key.toLowerCase();
  enabled = enabled ? 1 : 0;

  try {
    const id = crypto.randomUUID();
    db.prepare('INSERT INTO feature_flags (id, org_id, feature_key, enabled) VALUES (?, ?, ?, ?)').run(id, req.user.org_id, feature_key, enabled);
    const flag = db.prepare('SELECT * FROM feature_flags WHERE id = ?').get(id);
    res.json({ success: true, data: flag });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ success: false, error: 'Feature key already exists for this organization' });
    }
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH /api/admin/flags/:id — body: { enabled }
app.patch('/api/admin/flags/:id', authenticateToken, requireRole(['org_admin']), (req, res) => {
  const { id } = req.params;
  let { enabled } = req.body;
  enabled = enabled ? 1 : 0;

  try {
    const result = db.prepare('UPDATE feature_flags SET enabled = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND org_id = ?').run(enabled, id, req.user.org_id);
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Flag not found' });
    
    res.json({ success: true, data: { message: 'Flag updated successfully' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/admin/flags/:id
app.delete('/api/admin/flags/:id', authenticateToken, requireRole(['org_admin']), (req, res) => {
  const { id } = req.params;

  try {
    const result = db.prepare('DELETE FROM feature_flags WHERE id = ? AND org_id = ?').run(id, req.user.org_id);
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Flag not found' });
    
    res.json({ success: true, data: { message: 'Flag deleted successfully' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/user/check-flag — query: ?org_id=&feature_key=
app.get('/api/user/check-flag', (req, res) => {
  let { org_id, feature_key } = req.query;
  if (!org_id || !feature_key) return res.status(400).json({ success: false, error: 'org_id and feature_key required' });

  feature_key = feature_key.toLowerCase();

  try {
    const flag = db.prepare('SELECT enabled FROM feature_flags WHERE org_id = ? AND feature_key = ?').get(org_id, feature_key);
    
    if (!flag) {
      return res.json({ success: true, data: { status: 'NOT_FOUND' } });
    }

    res.json({ success: true, data: { status: flag.enabled ? 'ENABLED' : 'DISABLED' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Backend API running on http://localhost:${PORT}`);
});
