import { useState, useEffect } from 'react'
import { api } from '../../api'
import { Search, CheckCircle2, XCircle, AlertTriangle, Flag, ChevronDown } from 'lucide-react'

export default function UserApp() {
  const [orgs, setOrgs] = useState([])
  const [orgId, setOrgId] = useState('')
  const [featureKey, setFeatureKey] = useState('')
  const [result, setResult] = useState(null) // null | 'ENABLED' | 'DISABLED' | 'NOT_FOUND'
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getPublicOrgs().then((json) => {
      if (json.success) setOrgs(json.data)
    })
  }, [])

  async function handleCheck(e) {
    e.preventDefault()
    setChecking(true)
    setResult(null)
    setError('')
    const json = await api.checkFlag(orgId, featureKey)
    setChecking(false)
    if (json.success) {
      setResult(json.data.status)
    } else {
      setError(json.error)
    }
  }

  const resultConfig = {
    ENABLED: {
      icon: <CheckCircle2 className="w-8 h-8 text-emerald-500" />,
      bg: 'bg-emerald-50 border-emerald-200',
      text: 'text-emerald-800',
      message: (key) => `Feature "${key}" is ENABLED for this organization.`,
    },
    DISABLED: {
      icon: <XCircle className="w-8 h-8 text-red-400" />,
      bg: 'bg-red-50 border-red-200',
      text: 'text-red-800',
      message: (key) => `Feature "${key}" is DISABLED for this organization.`,
    },
    NOT_FOUND: {
      icon: <AlertTriangle className="w-8 h-8 text-amber-400" />,
      bg: 'bg-amber-50 border-amber-200',
      text: 'text-amber-800',
      message: (key) => `Feature key "${key}" was not found for this organization.`,
    },
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <div className="bg-purple-600 p-4 rounded-3xl mb-5 shadow-lg shadow-purple-900/50">
            <Flag className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Feature Flag Checker</h1>
          <p className="text-purple-300 text-sm mt-2">Check if a feature is enabled for your organization</p>
        </div>

        {/* Card */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 shadow-2xl">
          <form onSubmit={handleCheck} className="space-y-5">
            {/* Org Dropdown */}
            <div>
              <label className="block text-sm font-medium text-purple-200 mb-2">Organization</label>
              <div className="relative">
                <select
                  required
                  value={orgId}
                  onChange={(e) => setOrgId(e.target.value)}
                  className="w-full appearance-none bg-white/10 border border-white/20 text-white rounded-xl px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent text-sm"
                >
                  <option value="" className="bg-slate-800 text-gray-300">Select an organization…</option>
                  {orgs.map((org) => (
                    <option key={org.id} value={org.id} className="bg-slate-800 text-white">
                      {org.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-300 pointer-events-none" />
              </div>
            </div>

            {/* Feature Key Input */}
            <div>
              <label className="block text-sm font-medium text-purple-200 mb-2">Feature Key</label>
              <input
                type="text"
                required
                value={featureKey}
                onChange={(e) => setFeatureKey(e.target.value)}
                placeholder="e.g. dark_mode"
                className="w-full bg-white/10 border border-white/20 text-white placeholder-purple-300/60 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent text-sm font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={checking}
              className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl text-sm transition-all duration-200 shadow-lg shadow-purple-900/40"
            >
              <Search className="w-4 h-4" />
              {checking ? 'Checking…' : 'Check Flag'}
            </button>
          </form>

          {/* Error */}
          {error && (
            <div className="mt-5 bg-red-500/20 border border-red-500/30 text-red-300 text-sm px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          {/* Result */}
          {result && resultConfig[result] && (
            <div
              className={`mt-5 border rounded-2xl px-5 py-4 flex items-start gap-3 ${resultConfig[result].bg}`}
            >
              <div className="shrink-0 mt-0.5">{resultConfig[result].icon}</div>
              <p className={`text-sm font-medium leading-relaxed ${resultConfig[result].text}`}>
                {resultConfig[result].message(featureKey)}
              </p>
            </div>
          )}
        </div>

        <p className="text-center text-purple-400/50 text-xs mt-8">
          No login required · Feature Flag Management System
        </p>
      </div>
    </div>
  )
}
