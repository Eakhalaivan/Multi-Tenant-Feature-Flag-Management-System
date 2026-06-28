const API_URL = 'http://localhost:3001/api'

export const api = {
  // Auth
  superAdminLogin: (data) =>
    fetch(`${API_URL}/auth/super-admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  adminLogin: (data) =>
    fetch(`${API_URL}/auth/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  adminSignup: (data) =>
    fetch(`${API_URL}/auth/admin/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  // Super Admin
  getOrgs: (token) =>
    fetch(`${API_URL}/super-admin/orgs`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then((r) => r.json()),

  createOrg: (name, token) =>
    fetch(`${API_URL}/super-admin/orgs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name }),
    }).then((r) => r.json()),

  // Public
  getPublicOrgs: () =>
    fetch(`${API_URL}/user/orgs`).then((r) => r.json()),

  checkFlag: (org_id, feature_key) =>
    fetch(
      `${API_URL}/user/check-flag?org_id=${encodeURIComponent(org_id)}&feature_key=${encodeURIComponent(feature_key)}`
    ).then((r) => r.json()),

  // Org Admin - Flags
  getFlags: (token) =>
    fetch(`${API_URL}/admin/flags`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then((r) => r.json()),

  createFlag: (data, token) =>
    fetch(`${API_URL}/admin/flags`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  toggleFlag: (id, enabled, token) =>
    fetch(`${API_URL}/admin/flags/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ enabled }),
    }).then((r) => r.json()),

  deleteFlag: (id, token) =>
    fetch(`${API_URL}/admin/flags/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }).then((r) => r.json()),
}
