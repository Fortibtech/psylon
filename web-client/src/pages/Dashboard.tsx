// src/pages/Dashboard.tsx

import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  FiCalendar,
  FiFolder,
  FiMessageCircle,
} from 'react-icons/fi'

const Dashboard: React.FC = () => {
  const { token, user, practitioner } = useAuth()
  const navigate = useNavigate()
  const [loadingProfile, setLoadingProfile] = useState(true)

  // Si un praticien arrive ici, on le redirige vers /practitioner/slots
  useEffect(() => {
    if (token && user) {
      if (
        user.roles.includes('ROLE_PRACTITIONER') &&
        practitioner
      ) {
        navigate('/practitioner/slots', { replace: true })
        return
      }
      // Si c'est juste un patient, on arrête le loader
      setLoadingProfile(false)
    }
  }, [token, user, practitioner, navigate])

  // Si pas de token → redirection vers /login
  useEffect(() => {
    if (!token) {
      navigate('/login', { replace: true })
    }
  }, [token, navigate])

  // Tant que user est null (profil non chargé) ou qu'on doit charger, affichez un loader
  if (loadingProfile || !token || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-sea-green-dark">Chargement du profil…</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-sea-green-light flex justify-center items-start py-8 px-4">
      <div className="w-full max-w-3xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-sea-green-dark">
            Bonjour, {user.prenom ? user.prenom : user.email}
          </h1>
          <p className="text-gray-600 mt-1">
            Que souhaitez-vous faire aujourd’hui ?
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div
            onClick={() => navigate('/practitioner/slots')}
            className="
              flex items-center
              bg-white rounded-lg shadow-lg
              p-6 cursor-pointer
              hover:shadow-xl transition-shadow
            "
          >
            <FiCalendar
              size={28}
              className="text-sea-green-dark mr-4"
            />
            <span className="text-lg font-medium text-sea-green-dark">
              Prendre rendez-vous
            </span>
          </div>

          <div
            onClick={() => navigate('/practitioner/appointments')}
            className="
              flex items-center
              bg-white rounded-lg shadow-lg
              p-6 cursor-pointer
              hover:shadow-xl transition-shadow
            "
          >
            <FiCalendar
              size={28}
              className="text-sea-green-dark mr-4"
            />
            <span className="text-lg font-medium text-sea-green-dark">
              Voir mes rendez-vous
            </span>
          </div>

          <div
            onClick={() => navigate('/documents')}
            className="
              flex items-center
              bg-white rounded-lg shadow-lg
              p-6 cursor-pointer
              hover:shadow-xl transition-shadow
            "
          >
            <FiFolder
              size={28}
              className="text-sea-green-dark mr-4"
            />
            <span className="text-lg font-medium text-sea-green-dark">
              Mes documents
            </span>
          </div>

          <div
            onClick={() => navigate('/practitioner/messages')}
            className="
              flex items-center
              bg-white rounded-lg shadow-lg
              p-6 cursor-pointer
              hover:shadow-xl transition-shadow
            "
          >
            <FiMessageCircle
              size={28}
              className="text-sea-green-dark mr-4"
            />
            <span className="text-lg font-medium text-sea-green-dark">
              Contacter mon praticien
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
