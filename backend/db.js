const Database = require('better-sqlite3');
const crypto = require('crypto');
const path = require('path');

const dbPath = path.join(__dirname, 'data.db');
const db = new Database(dbPath);

// Initialize Schema
function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS organizations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('super_admin', 'org_admin', 'end_user')),
      org_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (org_id) REFERENCES organizations (id)
    );

    CREATE TABLE IF NOT EXISTS feature_flags (
      id TEXT PRIMARY KEY,
      org_id TEXT NOT NULL,
      feature_key TEXT NOT NULL,
      enabled BOOLEAN NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (org_id) REFERENCES organizations (id),
      UNIQUE(org_id, feature_key)
    );
  `);

  // Seed super admin
  const superAdminEmail = 'admin@system.com';
  const superAdminPass = 'superadmin123';
  
  const existingAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get(superAdminEmail);
  if (!existingAdmin) {
    const salt = 'fixed_salt_for_simplicity'; // In real app, generate salt
    const passwordHash = crypto.pbkdf2Sync(superAdminPass, salt, 1000, 64, 'sha512').toString('hex');
    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO users (id, email, password_hash, role) 
      VALUES (?, ?, ?, ?)
    `).run(id, superAdminEmail, passwordHash, 'super_admin');
    console.log('Seeded super admin: admin@system.com / superadmin123');
  }
}

// Utility to hash password (same params as seed)
function hashPassword(password) {
  const salt = 'fixed_salt_for_simplicity';
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

module.exports = {
  db,
  initDb,
  hashPassword
};
