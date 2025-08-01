// src/pages/TakeAppointmentPage.tsx

import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { fetchAllPractitioners, PractitionerReadDto } from '../api/practitionerApi'
import { fetchSlots, AvailabilitySlot } from '../api/appointmentApi'
import { Appointment } from '../api/appointmentApi'
import { createAppointment } from '../api/appointmentApi'
import { format, parseISO } from 'date-fns'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

interface SlotWithInfo {
  slotId: number
  startAt: string
  endAt: string
  practitionerId: number
  practitionerName: string
  speciality: string
}

const TakeAppointmentPage: React.FC = () => {
  const { token, user } = useAuth()
  const navigate = useNavigate()

  // 1) Charger la liste des praticiens
  const [practitioners, setPractitioners] = useState<PractitionerReadDto[]>([])
  const [loadingPracts, setLoadingPracts] = useState<boolean>(true)

  // 2) Praticien sélectionné
  const [selectedPract, setSelectedPract] = useState<number | null>(null)

  // 3) Créneaux “bruts” disponible pour le praticien (AvailabilitySlot)
  const [rawSlots, setRawSlots] = useState<AvailabilitySlot[]>([])
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false)

  // 4) Rendez-vous déjà pris pour ce praticien (Appointment)
  const [existingAppointments, setExistingAppointments] = useState<Appointment[]>([])
  const [loadingAppts, setLoadingAppts] = useState<boolean>(false)

  // 5) Créneaux finaux affichables (exclusion de ceux en chevauchement)
  const [availableSlots, setAvailableSlots] = useState<SlotWithInfo[]>([])

  // 6) Erreur si chevauchement au moment de réserver
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // --- Charger tous les praticiens au montage ---
  useEffect(() => {
    const loadPractitioners = async () => {
      try {
        setLoadingPracts(true)
        const data = await fetchAllPractitioners()
        setPractitioners(data)
      } catch (err) {
        console.error('Erreur chargement praticiens :', err)
        setPractitioners([])
      } finally {
        setLoadingPracts(false)
      }
    }
    if (token) loadPractitioners()
  }, [token])

  // --- Dès qu’on sélectionne un praticien, charger :
  //     a) rawSlots (tous les créneaux possibles dans AvailabilitySlot)
  //     b) existingAppointments (tous les RDV de ce praticien)
  useEffect(() => {
    if (!selectedPract) {
      setRawSlots([])
      setExistingAppointments([])
      setAvailableSlots([])
      return
    }

    const loadSlotsAndAppointments = async () => {
      try {
        setLoadingSlots(true)
        setLoadingAppts(true)

        // a) Récupérer tous les créneaux “disponibles” (AvailabilitySlot)
        const slotsData = await fetchSlots(selectedPract)
        setRawSlots(slotsData)

        // b) Récupérer tous les RDV déjà pris (Appointment)
        const apptsData = await fetchPractitionerAppointments(selectedPract)
        setExistingAppointments(apptsData)
      } catch (err) {
        console.error('Erreur chargement créneaux ou RDV existants :', err)
        setRawSlots([])
        setExistingAppointments([])
      } finally {
        setLoadingSlots(false)
        setLoadingAppts(false)
      }
    }

    loadSlotsAndAppointments()
  }, [selectedPract])

  // --- Filtrer les créneaux rawSlots pour ne conserver que ceux qui ne chevauchent rien ---
  useEffect(() => {
    if (rawSlots.length === 0) {
      setAvailableSlots([])
      return
    }

    // On transforme les AvailabilitySlot en SlotWithInfo
    const allSlots: SlotWithInfo[] = rawSlots.map((r) => {
      // Trouver le nom du praticien pour l’affichage
      const prac = practitioners.find((p) => p.id === selectedPract)
      return {
        slotId: r.id,
        practitionerId: selectedPract as number,
        practitionerName: prac ? `${prac.prenom} ${prac.nom}` : 'Praticien',
        speciality: prac ? prac.speciality : '',
        startAt: r.startAt,
        endAt: r.endAt,
      }
    })

    // Filtrer : on enlève tout créneau qui chevauche un rendez-vous existant
    const filtered = allSlots.filter((slot) => {
      const startNew = parseISO(slot.startAt).getTime()
      const endNew = parseISO(slot.endAt).getTime()

      // Si l’un des Rendez-vous existants chevauche, on supprime
      const conflict = existingAppointments.some((appt) => {
        const startExist = parseISO(appt.startAt).getTime()
        const endExist = parseISO(appt.endAt).getTime()
        return startExist < endNew && endExist > startNew
      })
      return !conflict
    })

    setAvailableSlots(filtered)
  }, [rawSlots, existingAppointments, practitioners, selectedPract])

  // --- Fonction pour réserver un créneau (appel createAppointment) ---
  const handleBook = async (slot: SlotWithInfo) => {
    if (!user?.id) {
      alert('Vous devez être connecté(e) pour réserver un rendez-vous.')
      return
    }

    setErrorMessage(null)

    try {
      await createAppointment({
        user: `/api/users/${user.id}`,
        practitioner: `/api/practitioners/${slot.practitionerId}`,
        startAt: slot.startAt,
        endAt: slot.endAt,
        description: 'Rendez-vous pris en ligne',
        status: 'PENDING',
      })

      alert('Votre rendez-vous de 30 minutes a bien été réservé.')
      // On retire immédiatement ce créneau de la liste disponible
      setAvailableSlots((prev) =>
        prev.filter((s) => s.slotId !== slot.slotId)
      )
    } catch (err: any) {
      // Si l’API renvoie une violation, on affiche le message
      if (err.response?.data?.['hydra:description']) {
        setErrorMessage(err.response.data['hydra:description'])
      } else {
        setErrorMessage('Impossible de réserver ce créneau.')
      }
      console.error(err)
    }
  }

  if (!token) {
    return <div className="p-4">Vous devez vous connecter.</div>
  }

  return (
    <div className="min-h-screen bg-sea-green-light p-4">
      <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-lg space-y-6">
        <h2 className="text-2xl font-semibold text-sea-green-dark">
          Prendre un rendez-vous (30 minutes)
        </h2>

        {/* Sélection du praticien */}
        <div>
          {loadingPracts ? (
            <p>Chargement des praticiens…</p>
          ) : (
            <select
              className="w-full p-2 border border-sea-green-dark/30 rounded focus:ring-2 focus:ring-sea-green-accent"
              value={selectedPract ?? ''}
              onChange={(e) => {
                setSelectedPract(Number(e.target.value))
                setErrorMessage(null)
              }}
            >
              <option value="">-- Sélectionnez un praticien --</option>
              {practitioners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.prenom} {p.nom} ({p.speciality})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Créneaux disponibles */}
        {selectedPract && (
          <div>
            <h3 className="text-xl font-medium text-sea-green-dark mb-2">
              Créneaux de 30 minutes disponibles
            </h3>

            {loadingSlots || loadingAppts ? (
              <p>Chargement des données…</p>
            ) : availableSlots.length > 0 ? (
              <ul className="space-y-2">
                {availableSlots.map((slot) => (
                  <li
                    key={slot.slotId}
                    className="flex justify-between items-center bg-sea-green-light p-3 rounded"
                  >
                    <div>
                      {format(parseISO(slot.startAt), 'yyyy-MM-dd HH:mm')} –{' '}
                      {format(parseISO(slot.endAt), 'HH:mm')}
                    </div>
                    <button
                      onClick={() => handleBook(slot)}
                      className="px-3 py-1 bg-sea-green text-white rounded hover:bg-sea-green-dark"
                    >
                      Réserver
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">Aucun créneau disponible.</p>
            )}
          </div>
        )}

        {errorMessage && (
          <div className="p-2 bg-red-100 text-red-800 border border-red-200 rounded">
            {errorMessage}
          </div>
        )}

        <button
          onClick={() => navigate('/dashboard')}
          className="mt-4 px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
        >
          ← Retour au tableau de bord
        </button>
      </div>
    </div>
  )
}

export default TakeAppointmentPage

