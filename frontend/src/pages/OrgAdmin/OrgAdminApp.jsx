import { Routes, Route } from 'react-router-dom'
import Auth from './Auth'
import Dashboard from './Dashboard'

export default function OrgAdminApp() {
  return (
    <Routes>
      <Route path="/" element={<Auth />} />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  )
}
