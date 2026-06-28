import { Routes, Route, Navigate } from 'react-router-dom'
import SuperAdminApp from './pages/SuperAdmin/SuperAdminApp'
import OrgAdminApp from './pages/OrgAdmin/OrgAdminApp'
import UserApp from './pages/User/UserApp'

export default function App() {
  return (
    <Routes>
      <Route path="/super-admin/*" element={<SuperAdminApp />} />
      <Route path="/admin/*" element={<OrgAdminApp />} />
      <Route path="/*" element={<UserApp />} />
    </Routes>
  )
}
