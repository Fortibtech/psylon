import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

interface PractitionerUser {
  id: number
  email: string
  nom: string
  prenom: string
  photoUrl?: string
  timezone?: string
  speciality: string
  bio: string
}

interface AvailabilitySlotFromApi {
  id: number
  startAt: string
  endAt: string
}

const PublicPractitionerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const { token } = useAuth()

  const [practitioner, setPractitioner] = useState<PractitionerUser | null>(null)
  const [slots, setSlots] = useState<AvailabilitySlotFromApi[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError(null)

    axios
      .get(`/practitioners/${id}`, {
        headers: { Accept: 'application/json' },
      })
      .then((resp) => {
        setPractitioner(resp.data as PractitionerUser)
      })
      .catch((err) => {
        console.error(err)
        setError(`Impossible de charger le praticien [ID=${id}].`)
      })
      .finally(() => setLoading(false))
  }, [id, token])

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError(null)

    axios
      .get(`/practitioners/${id}/availability-slots`, {
        headers: { Accept: 'application/json' },
      })
      .then((resp) => {
        setSlots(Array.isArray(resp.data) ? resp.data : resp.data['hydra:member'] || [])
      })
      .catch((err) => {
        console.error(err)
        setError(`Impossible de charger les créneaux pour le praticien [ID=${id}].`)
      })
      .finally(() => setLoading(false))
  }, [id, token])

  const handleBook = (slotId: number) => {
    if (!token) {
      navigate('/login', { state: { from: location } })
    } else {
      navigate(`/appointments/new?slot=${slotId}`)
    }
  }

  if (loading) {
    return <div className="min-h-screen bg-gradient-to-b from-sea-green-lighter to-white p-4 text-center">Chargement…</div>
  }

  if (error) {
    return <div className="min-h-screen bg-gradient-to-b from-sea-green-lighter to-white p-4 text-red-600 text-center">{error}</div>
  }

  if (!practitioner) {
    return <div className="min-h-screen bg-gradient-to-b from-sea-green-lighter to-white p-4 text-center">Praticien introuvable.</div>
  }

  const {
    prenom,
    nom,
    photoUrl,
    speciality,
    bio,
  } = practitioner

  return (
    <div className="min-h-screen bg-gradient-to-b from-sea-green-lighter to-white p-4">
      <div className="max-w-3xl mx-auto">
        <button onClick={() => navigate(-1)} className="mb-4 text-blue-600 hover:underline">
          ← Retour à la liste
        </button>

        <div className="flex items-center space-x-6 mb-6">
          {photoUrl && (
            <img src={photoUrl} alt={`Photo de ${prenom} ${nom}`} className="w-32 h-32 rounded-full object-cover" />
          )}
          <div>
            <h1 className="text-3xl font-bold">{prenom} {nom}</h1>
            <p className="text-gray-700 capitalize">{speciality}</p>
          </div>
        </div>

        {bio && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-2">À propos</h2>
            <p className="text-gray-800">{bio}</p>
          </div>
        )}

        <div>
          <h2 className="text-2xl font-semibold mb-4">Créneaux disponibles</h2>
          {slots.length === 0 ? (
            <p>Aucun créneau disponible pour le moment.</p>
          ) : (
            <ul className="space-y-4">
              {slots.map((slot) => {
                const start = new Date(slot.startAt)
                const end = new Date(slot.endAt)
                const formatted = `${start.toLocaleDateString('fr-FR', {
                  weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
                })} de ${start.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} à ${end.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`

                return (
                  <li key={slot.id} className="flex items-center justify-between border p-4 rounded-lg bg-white">
                    <span className="text-gray-800">{formatted}</span>
                    <button onClick={() => handleBook(slot.id)} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
                      Réserver
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

export default PublicPractitionerDetail
