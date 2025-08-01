// src/pages/SmartRedirectAfterLogin.tsx
import React, { useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function SmartRedirectAfterLogin() {
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) return
    if (user.roles?.includes('ROLE_PRACTITIONER')) {
      navigate('/practitioner/slots', { replace: true })
    } else {
      navigate('/dashboard', { replace: true })
    }
  }, [user, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center text-sea-green-dark">
      Redirection en cours…
    </div>
  )
}
