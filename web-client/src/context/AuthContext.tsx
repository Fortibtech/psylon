// src/context/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import axios from 'axios'

interface User {
  id: any
  email: string
  nom?: string
  prenom?: string
  roles: string[]
  timezone?: string
}

interface Practitioner {
  id: number
  speciality: string
  bio: string
  photoUrl?: string
  availabilitySlots: { id: number; startAt: string; endAt: string }[]
}

interface AuthContextType {
  token: string | null
  user: User | null
  practitioner: Practitioner | null
  login: (credentials: { email: string; password: string }) => Promise<void>
  register: (payload: any) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  // 1️⃣ Lire initialement le token depuis le localStorage
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('jwt'))
  const [user, setUser] = useState<User | null>(null)
  const [practitioner, setPractitioner] = useState<Practitioner | null>(null)

  // 2️⃣ Définir la baseURL de axios (même pour les pages publiques)
  useEffect(() => {
    axios.defaults.baseURL = 'https://mel.maximuss-dev.com'
  }, [])

  // 3️⃣ À chaque changement de token (login / logout), configurer axios et charger le profil
  useEffect(() => {
    if (token) {
      localStorage.setItem('jwt', token)
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

      // Décoder le JWT pour récupérer l’email + roles (payload)
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setUser({ id: null, email: payload.username, roles: payload.roles })
      } catch {
        setUser(null)
      }

      // Charger le profil complet (/api/profile) pour avoir id, nom, prenom, timezone, practitioner, etc.
      axios
        .get('/api/profile')
        .then((res) => {
          const data = res.data
          setUser({
            id: data.id,
            email: data.email,
            nom: data.nom,
            prenom: data.prenom,
            roles: data.roles,
            timezone: data.timezone,
          })
          if (data.practitioner) {
            setPractitioner({
              id: data.practitioner.id,
              speciality: data.practitioner.speciality,
              bio: data.practitioner.bio,
              photoUrl: data.practitioner.photoUrl,
              availabilitySlots: data.practitioner.availabilitySlots,
            })
          } else {
            setPractitioner(null)
          }
        })
        .catch((err) => {
          console.error('Erreur /api/profile :', err)
          setUser(null)
          setPractitioner(null)
        })
    } else {
      // Pas de token → on efface tout
      localStorage.removeItem('jwt')
      delete axios.defaults.headers.common['Authorization']
      setUser(null)
      setPractitioner(null)
    }
  }, [token])

  const login = async ({ email, password }: { email: string; password: string }) => {
    const { data } = await axios.post('/api/login_check', { email, password })
    setToken(data.token)
  }

  const register = async (payload: any) => {
    // payload: { email, password, confirmPassword, nom, prenom, timezone, role, speciality?, bio?, photo?, availabilitySlots? }
    let response
    const hasFile = payload.photo instanceof File
    if (hasFile) {
      const form = new FormData()
      form.append('email', payload.email)
      form.append('password', payload.password)
      form.append('confirmPassword', payload.confirmPassword)
      form.append('nom', payload.nom)
      form.append('prenom', payload.prenom)
      form.append('timezone', payload.timezone)
      form.append('role', payload.role)
      form.append('speciality', payload.speciality)
      form.append('bio', payload.bio)
      form.append('photo', payload.photo)
      form.append('availabilitySlots', JSON.stringify(payload.availabilitySlots))
      response = await axios.post('/api/register', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    } else {
      response = await axios.post('/api/register', payload)
    }
    setToken(response.data.token)
  }

  const logout = () => {
    setToken(null)
  }

  return (
    <AuthContext.Provider value={{ token, user, practitioner, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider')
  return ctx
}

export default AuthContext
