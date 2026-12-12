import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import { useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

import LandingPage from './pages/LandingPage'
import Login from './pages/Login'
import Register from './pages/Register'
import MentorDashboard from './pages/MentorDashboard'
import StudentDashboard from './pages/StudentDashboard'
import Workspace from './pages/Workspace'

function HomeRedirect() {
  const { user, profile, loading } = useAuth()

  if (loading) return <p>Loading...</p>

  // Visitors see the public landing page
  if (!user) return <LandingPage />

  // Wait until the user's profile is loaded
  if (!profile) return <p>Loading profile...</p>

  // Logged-in users go to their respective dashboards
  return (
    <Navigate
      to={profile.role === 'mentor' ? '/mentor' : '/student'}
      replace
    />
  )
}

function Unauthorized() {
  return <h1>You are not authorized to access this page.</h1>
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Shared Workspace */}
        <Route element={<ProtectedRoute allowedRoles={['mentor', 'student']} />}>
          <Route path="/workspace/:sessionId" element={<Workspace />} />
        </Route>

        {/* Student routes */}
        <Route element={<ProtectedRoute allowedRoles={['student']} />}>
          <Route path="/student" element={<StudentDashboard />} />
        </Route>

        {/* Mentor routes */}
        <Route element={<ProtectedRoute allowedRoles={['mentor']} />}>
          <Route path="/mentor" element={<MentorDashboard />} />
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
