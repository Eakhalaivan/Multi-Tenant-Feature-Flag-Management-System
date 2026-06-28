# Multi-Tenant Feature Flag Management System

A full-stack SaaS application for managing feature flags across multiple organizations, built with Node.js + Express on the backend and React + Tailwind CSS on the frontend.

## Project Structure

```
/
├── backend/          ← Node.js REST API (port 3001)
│   ├── index.js      ← Express app, routes, JWT middleware
│   ├── db.js         ← SQLite setup, schema creation, seed
│   └── package.json
├── frontend/         ← React + Tailwind CSS SPA (port 5174)
│   ├── src/
│   │   ├── App.jsx           ← Root router
│   │   ├── api.js            ← Centralized API client
│   │   ├── pages/
│   │   │   ├── SuperAdmin/   ← Super Admin app (route: /super-admin)
│   │   │   ├── OrgAdmin/     ← Org Admin app  (route: /admin)
│   │   │   └── User/         ← End User app   (route: /)
│   └── package.json
└── README.md
```

## Prerequisites
- Node.js (v18+)
- npm

---

## How to Run the Backend

```bash
cd backend
npm install
node index.js
```

The API will start on **http://localhost:3001**. On first run, it automatically creates `data.db` and seeds the super admin user.

---

## How to Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

The React app will start (typically on **http://localhost:5173** or **http://localhost:5174**).

Then navigate to the appropriate route in your browser:

| App              | URL                        | Description                            |
|------------------|----------------------------|----------------------------------------|
| End User Checker | `http://localhost:5174/`   | Public flag checker (no login needed)  |
| Super Admin      | `http://localhost:5174/super-admin` | Manage organizations          |
| Org Admin        | `http://localhost:5174/admin`       | Manage feature flags          |

---

## Default Super Admin Credentials

- **Email:** `admin@system.com`
- **Password:** `superadmin123`

---

## End-to-End Walkthrough

1. **Start the backend** — `cd backend && node index.js`
2. **Start the frontend** — `cd frontend && npm run dev`

3. **Create an Organization (Super Admin)**
   - Go to `http://localhost:5174/super-admin`
   - Login with `admin@system.com` / `superadmin123`
   - Enter an org name (e.g., `Acme Corp`) and click **Create**
   - Copy the generated **Org ID** from the table

4. **Sign up as Org Admin**
   - Go to `http://localhost:5174/admin`
   - Switch to the **Signup** tab
   - Select your organization from the dropdown
   - Enter an email (e.g., `admin@acme.com`) and password, then click **Create Account**

5. **Manage Feature Flags**
   - Switch to the **Login** tab and sign in with your new credentials
   - Add a feature flag (e.g., `dark_mode`, enabled)
   - Toggle flags on/off using the inline switch
   - Delete flags using the trash icon

6. **Check a Flag (End User)**
   - Go to `http://localhost:5174/`
   - Select **Acme Corp** from the dropdown
   - Enter `dark_mode` in the feature key field and click **Check Flag**
   - See the result: ✅ Enabled, ❌ Disabled, or ⚠️ Not Found
