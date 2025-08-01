// src/pages/Login.tsx
import React, { useState, useEffect } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

type LocationState = { successMessage?: string }

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState
  const [flash, setFlash] = useState<string | null>(state?.successMessage || null)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (flash) {
      const id = setTimeout(() => setFlash(null), 5000)
      return () => clearTimeout(id)
    }
  }, [flash])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await login({ email, password })
      // Redirige vers la route intelligente
      navigate('/after-login')
    } catch (err: any) {
      setError(err.response?.data?.message || err.message)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sea-green-lighter to-white flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-sea-green-accent rounded-2xl shadow-xl p-8">
        <h1 className="text-3xl font-bold text-center text-sea-green-dark mb-6">
          Connexion à votre compte
        </h1>

        {flash && (
          <div className="mb-4 p-3 rounded text-sm bg-green-100 text-green-800 border border-green-200">
            {flash}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded text-sm bg-red-100 text-red-800 border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sea-green-dark mb-1 text-sm">Adresse email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-sea-green-dark/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-sea-green-accent"
              autoComplete="email"
            />
          </div>

          <div>
            <label className="block text-sea-green-dark mb-1 text-sm">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border border-sea-green-dark/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-sea-green-accent"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-sea-green-accent hover:bg-sea-green-dark text-white font-semibold rounded-lg transition shadow-md"
          >
            Se connecter
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-sea-green-dark">
          Pas encore de compte ?{' '}
          <Link to="/register" className="font-medium underline hover:text-sea-green">
            Créer un compte
          </Link>
        </p>
      </div>
    </div>
  )
}
