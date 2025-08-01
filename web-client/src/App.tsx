// src/App.tsx

import React, { JSX } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

import Login                   from './pages/Login'
import Register                from './pages/Register'
import Dashboard               from './pages/Dashboard'
import TakeAppointmentPage     from './pages/TakeAppointmentPage'
import PractitionerLayout      from './pages/practitioner/PractitionerLayout'
import SlotsPage               from './pages/practitioner/SlotsPage'
import AppointmentsPage        from './pages/practitioner/AppointmentsPage'
import ProfilePage             from './pages/practitioner/ProfilePage'
import PublicPractitionerList  from './pages/PublicPractitionerList'
import PublicPractitionerDetail from './pages/PublicPractitionerDetail'
import SmartRedirectAfterLogin from './pages/SmartRedirectAfterLogin'

const PrivateRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<PublicPractitionerList />} />
          <Route path="/practitioner/:id" element={<PublicPractitionerDetail />} />
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Route intelligente après login */}
          <Route
            path="/after-login"
            element={
              <PrivateRoute>
                <SmartRedirectAfterLogin />
              </PrivateRoute>
            }
          />

          {/* Dashboard patient */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />

          {/* Prendre un rendez-vous */}
          <Route
            path="/take-appointment"
            element={
              <PrivateRoute>
                <TakeAppointmentPage />
              </PrivateRoute>
            }
          />

          {/* Dashboard praticien/layout */}
          <Route
            path="/practitioner"
            element={
              <PrivateRoute>
                <PractitionerLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<Navigate to="slots" replace />} />
            <Route path="slots"         element={<SlotsPage />} />
            <Route path="appointments"  element={<AppointmentsPage />} />
            <Route path="profile"       element={<ProfilePage />} />
          </Route>

          {/* catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
