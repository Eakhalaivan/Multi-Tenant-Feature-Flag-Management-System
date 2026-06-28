import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api'
import { ShieldCheck, LogOut, Plus, Building2, Copy, Check } from 'lucide-react'

export default function SuperAdminDashboard() {
  const [orgs, setOrgs] = useState([])
  const [orgName, setOrgName] = useState('')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const [copiedId, setCopiedId] = useState(null)
  const navigate = useNavigate()

  const token = localStorage.getItem('super_admin_token')

  useEffect(() => {
    if (!token) { navigate('/super-admin'); return }
    fetchOrgs()
  }, [])

  async function fetchOrgs() {
    const json = await api.getOrgs(token)
    if (!json.success) {
      if (json.error === 'Forbidden' || json.error === 'Unauthorized') {
        handleLogout()
      }
      return
    }
    setOrgs(json.data)
    setLoading(false)
  }

  async function handleCreate(e) {
    e.preventDefault()
    setCreating(true)
    setError('')
    const json = await api.createOrg(orgName, token)
    setCreating(false)
    if (json.success) {
      setOrgName('')
      fetchOrgs()
    } else {
      setError(json.error)
    }
  }

  function handleLogout() {
    localStorage.removeItem('super_admin_token')
    navigate('/super-admin')
  }

  async function copyToClipboard(text) {
    await navigator.clipboard.writeText(text)
    setCopiedId(text)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-semibold text-sm">System Admin</h1>
              <p className="text-gray-400 text-xs">Feature Flag Management</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Create Org Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-400" />
            Create Organization
          </h2>
          {error && (
            <div className="mb-4 bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          <form onSubmit={handleCreate} className="flex gap-3">
            <input
              type="text"
              required
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Organization name…"
              className="flex-1 bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
            <button
              type="submit"
              disabled={creating}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              {creating ? 'Creating…' : 'Create'}
            </button>
          </form>
        </div>

        {/* Orgs Table */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-800 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-400" />
            <h2 className="text-white font-semibold text-lg">Organizations</h2>
            <span className="ml-auto bg-gray-800 text-gray-400 text-xs font-medium px-2.5 py-1 rounded-full">
              {orgs.length}
            </span>
          </div>

          {loading ? (
            <div className="px-6 py-12 text-center text-gray-500">Loading…</div>
          ) : orgs.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-500">
              No organizations yet. Create one above.
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Name</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">ID</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Created At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {orgs.map((org) => (
                  <tr key={org.id} className="hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4 text-white font-medium text-sm">{org.name}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <code className="text-xs text-gray-400 font-mono bg-gray-800 px-2 py-1 rounded">
                          {org.id}
                        </code>
                        <button
                          onClick={() => copyToClipboard(org.id)}
                          className="text-gray-500 hover:text-gray-300 transition-colors"
                          title="Copy ID"
                        >
                          {copiedId === org.id ? (
                            <Check className="w-3.5 h-3.5 text-green-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-sm">
                      {new Date(org.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
