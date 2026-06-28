import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api'
import { Flag, LogOut, Plus, Trash2, ToggleLeft, ToggleRight, Clock } from 'lucide-react'

function parseToken(token) {
  try {
    return JSON.parse(atob(token.split('.')[1]))
  } catch {
    return {}
  }
}

export default function OrgAdminDashboard() {
  const [flags, setFlags] = useState([])
  const [loading, setLoading] = useState(true)
  const [newKey, setNewKey] = useState('')
  const [newEnabled, setNewEnabled] = useState(false)
  const [addError, setAddError] = useState('')
  const [adding, setAdding] = useState(false)
  const navigate = useNavigate()

  const token = localStorage.getItem('admin_token')
  const user = token ? parseToken(token) : {}

  useEffect(() => {
    if (!token) { navigate('/admin'); return }
    fetchFlags()
  }, [])

  async function fetchFlags() {
    const json = await api.getFlags(token)
    if (!json.success) {
      if (json.error === 'Forbidden' || json.error === 'Unauthorized') handleLogout()
      return
    }
    setFlags(json.data)
    setLoading(false)
  }

  async function handleAdd(e) {
    e.preventDefault()
    setAdding(true)
    setAddError('')
    const json = await api.createFlag({ feature_key: newKey, enabled: newEnabled }, token)
    setAdding(false)
    if (json.success) {
      setNewKey('')
      setNewEnabled(false)
      fetchFlags()
    } else {
      setAddError(json.error)
    }
  }

  async function handleToggle(flag) {
    // Optimistic update
    setFlags((prev) =>
      prev.map((f) => (f.id === flag.id ? { ...f, enabled: !f.enabled } : f))
    )
    const json = await api.toggleFlag(flag.id, !flag.enabled, token)
    if (!json.success) {
      // revert
      setFlags((prev) =>
        prev.map((f) => (f.id === flag.id ? { ...f, enabled: flag.enabled } : f))
      )
    } else {
      fetchFlags() // refresh to get updated_at
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this feature flag?')) return
    setFlags((prev) => prev.filter((f) => f.id !== id))
    await api.deleteFlag(id, token)
  }

  function handleLogout() {
    localStorage.removeItem('admin_token')
    navigate('/admin')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 p-2 rounded-lg">
              <Flag className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-gray-900 font-semibold text-sm">Feature Flags</h1>
              <p className="text-gray-400 text-xs">
                {user.email} · <span className="font-medium text-emerald-600">{user.org_name}</span>
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Add Flag Form */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-gray-900 font-semibold text-lg mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-emerald-500" />
            Add Feature Flag
          </h2>
          {addError && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">
              {addError}
            </div>
          )}
          <form onSubmit={handleAdd} className="flex items-center gap-3">
            <input
              type="text"
              required
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              placeholder="feature_key (e.g. dark_mode)"
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
            />
            {/* Toggle */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <div
                onClick={() => setNewEnabled(!newEnabled)}
                className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                  newEnabled ? 'bg-emerald-500' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                    newEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </div>
              <span className="text-sm text-gray-600">{newEnabled ? 'Enabled' : 'Disabled'}</span>
            </label>
            <button
              type="submit"
              disabled={adding}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              {adding ? 'Adding…' : 'Add'}
            </button>
          </form>
        </div>

        {/* Flags Table */}
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <Flag className="w-5 h-5 text-emerald-500" />
            <h2 className="text-gray-900 font-semibold text-lg">Feature Flags</h2>
            <span className="ml-auto bg-gray-100 text-gray-500 text-xs font-medium px-2.5 py-1 rounded-full">
              {flags.length}
            </span>
          </div>

          {loading ? (
            <div className="px-6 py-12 text-center text-gray-400">Loading…</div>
          ) : flags.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-400">
              No feature flags yet. Add one above.
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Feature Key</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Status</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Last Updated</th>
                  <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {flags.map((flag) => (
                  <tr key={flag.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4">
                      <code className="text-sm font-mono text-gray-800 bg-gray-100 px-2 py-0.5 rounded">
                        {flag.feature_key}
                      </code>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggle(flag)}
                        className="flex items-center gap-2 group"
                      >
                        <div
                          className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                            flag.enabled ? 'bg-emerald-500' : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                              flag.enabled ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            flag.enabled ? 'text-emerald-600' : 'text-gray-400'
                          }`}
                        >
                          {flag.enabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(flag.updated_at).toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(flag.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded"
                        title="Delete flag"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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
