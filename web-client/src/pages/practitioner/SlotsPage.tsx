import React, { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import {
  fetchSlots as fetchSlotsApi,
  createSlot,
  updateSlot,
  deleteSlot,
  AvailabilitySlot,
} from '../../api/availabilitySlotApi'
import { fetchAppointments, Appointment } from '../../api/appointmentApi'
import { format, parseISO } from 'date-fns'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import axios from 'axios'

interface FormState {
  startAt: Date | null
  endAt:   Date | null
}

export default function SlotsPage() {
  // ⚠️ Maintenant on prend user, plus practitioner
  const { user } = useAuth()

  // --- States principaux ---
  const [slots, setSlots] = useState<AvailabilitySlot[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError]       = useState<string | null>(null)

  // --- CRUD création de nouveau créneau ---
  const [form, setForm] = useState<FormState>({ startAt: null, endAt: null })
  const [submitting, setSubmitting] = useState<boolean>(false)

  // --- Édition d’un créneau existant ---
  const [editingSlotId, setEditingSlotId] = useState<number | null>(null)
  const [editStartAt, setEditStartAt] = useState<Date | null>(null)
  const [editEndAt,   setEditEndAt]   = useState<Date | null>(null)
  const [submittingEdit, setSubmittingEdit] = useState<boolean>(false)

  // --- Charger créneaux + rendez-vous depuis l’API ---
  const loadSlots = async () => {
if (!user || !user.id) {
      setSlots([])
      setAppointments([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      // 1) On récupère les créneaux
      const dataSlots = await fetchSlotsApi(user.id)
      // 2) On récupère les rendez-vous
      const dataAppts = await fetchAppointments(user.id)
      setSlots(dataSlots)
      setAppointments(dataAppts)
    } catch (err: any) {
      console.error('Erreur fetchSlots/fetchAppointments :', err)
      setError('Impossible de récupérer les créneaux et/ou rendez-vous.')
      setSlots([])
      setAppointments([])
    } finally {
      setLoading(false)
    }
  }

  // Dès qu’on connaît le user (praticien), on recharge la liste
  useEffect(() => {
    if (user) {
      loadSlots()
    } else {
      setSlots([])
      setAppointments([])
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  function extractApiErrorMessage(error: any): string {
    if (axios.isAxiosError(error)) {
      const apiError = error.response?.data
      if (apiError?.violations?.length > 0) {
        return apiError.violations[0].message || 'Erreur de validation.'
      }
      if (apiError?.['hydra:description']) {
        return apiError['hydra:description']
      }
      if (apiError?.detail) {
        return apiError.detail
      }
      return 'Erreur inconnue côté serveur.'
    }
    return 'Erreur réseau ou inattendue.'
  }

  // --- Création d’un nouveau créneau ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    if (!form.startAt || !form.endAt) {
      setError('Veuillez sélectionner une date de début et une date de fin.')
      return
    }
    if (form.endAt.getTime() <= form.startAt.getTime()) {
      setError('La date de fin doit être postérieure à la date de début.')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      await createSlot(
        user.id,
        form.startAt.toISOString(),
        form.endAt.toISOString()
      )
      // Recharge les créneaux et rendez-vous
      await loadSlots()
      setForm({ startAt: null, endAt: null })
    } catch (err: any) {
      console.error('Erreur createSlot :', err)
      setError(extractApiErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  // --- Suppression d’un créneau (si libre) ---
  const onClickDelete = async (slotId: number) => {
    const toDelete = slots.find((s) => s.id === slotId)
    if (!toDelete) return
    const startMs = parseISO(toDelete.startAt).getTime()
    const endMs   = parseISO(toDelete.endAt).getTime()
    const isTaken = appointments.some((appt) => {
      const apptStart = parseISO(appt.startAt).getTime()
      const apptEnd   = parseISO(appt.endAt).getTime()
      return apptStart < endMs && apptEnd > startMs
    })
    if (isTaken) {
      alert('Ce créneau a déjà un rendez-vous, impossible de le supprimer.')
      return
    }
    try {
      await deleteSlot(slotId)
      setSlots((prev) => prev.filter((s) => s.id !== slotId))
    } catch (err: any) {
      console.error('Erreur deleteSlot :', err)
      alert('Impossible de supprimer ce créneau.')
    }
  }

  // --- Entrer en mode “édition” pour un créneau donné ---
  const onClickEdit = (slot: AvailabilitySlot) => {
    const startMs = parseISO(slot.startAt).getTime()
    const endMs   = parseISO(slot.endAt).getTime()
    const isTaken = appointments.some((appt) => {
      const apptStart = parseISO(appt.startAt).getTime()
      const apptEnd   = parseISO(appt.endAt).getTime()
      return apptStart < endMs && apptEnd > startMs
    })
    if (isTaken) {
      alert('Ce créneau est déjà pris par un rendez-vous, impossible de le modifier.')
      return
    }
    setEditingSlotId(slot.id)
    setEditStartAt(parseISO(slot.startAt))
    setEditEndAt(parseISO(slot.endAt))
    setError(null)
  }

  // --- Enregistrer la modification d’un créneau ---
  const onSaveEdit = async () => {
    if (editingSlotId === null) return
    if (!editStartAt || !editEndAt) {
      setError('Veuillez sélectionner une date de début et une date de fin.')
      return
    }
    if (editEndAt.getTime() <= editStartAt.getTime()) {
      setError('La date de fin doit être postérieure à la date de début.')
      return
    }
    setError(null)
    setSubmittingEdit(true)
    try {
      await updateSlot(
        editingSlotId,
        editStartAt.toISOString(),
        editEndAt.toISOString()
      )
      await loadSlots()               // Recharge créneaux + RDV
      setEditingSlotId(null)
      setEditStartAt(null)
      setEditEndAt(null)
    } catch (err: any) {
      console.error('Erreur updateSlot :', err)
      if (err.response?.data?.['hydra:description']) {
        setError(err.response.data['hydra:description'])
      } else {
        setError('Impossible de modifier ce créneau.')
      }
    } finally {
      setSubmittingEdit(false)
    }
  }

  // --- Annuler l’édition (remet tout à l’état initial) ---
  const onCancelEdit = () => {
    setEditingSlotId(null)
    setEditStartAt(null)
    setEditEndAt(null)
    setError(null)
  }

  // --- Affichage “chargement…” ---
  if (loading) {
    return (
      <div className="p-4">
        <p>Chargement des créneaux et rendez-vous…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md space-y-6">
        <h1 className="text-2xl font-semibold text-sea-green-dark">
          Mes créneaux de disponibilité
        </h1>

        {/* --- 1) Tableau des créneaux existants --- */}
        <div>
          {Array.isArray(slots) && slots.length === 0 ? (
            <p className="text-gray-500">Aucun créneau pour le moment.</p>
          ) : (
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="bg-sea-green-light">
                  <th className="px-4 py-2 border text-left">Date de début</th>
                  <th className="px-4 py-2 border text-left">Date de fin</th>
                  <th className="px-4 py-2 border text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {slots.map((slot) => {
                  const slotStartMs = parseISO(slot.startAt).getTime()
                  const slotEndMs   = parseISO(slot.endAt).getTime()
                  const isTaken = appointments.some((appt) => {
                    const apptStart = parseISO(appt.startAt).getTime()
                    const apptEnd   = parseISO(appt.endAt).getTime()
                    return apptStart < slotEndMs && apptEnd > slotStartMs
                  })

                  // Mode “édition” pour le créneau dont l’ID === editingSlotId
                  if (editingSlotId === slot.id) {
                    return (
                      <tr key={slot.id} className="bg-yellow-50">
                        <td className="px-4 py-2 border">
                          <DatePicker
                            selected={editStartAt}
                            onChange={(date) => setEditStartAt(date as Date)}
                            showTimeSelect
                            timeIntervals={15}
                            timeFormat="HH:mm"
                            dateFormat="yyyy-MM-dd HH:mm"
                            className="w-full p-1 border border-gray-300 rounded"
                          />
                        </td>
                        <td className="px-4 py-2 border">
                          <DatePicker
                            selected={editEndAt}
                            onChange={(date) => setEditEndAt(date as Date)}
                            showTimeSelect
                            timeIntervals={15}
                            timeFormat="HH:mm"
                            dateFormat="yyyy-MM-dd HH:mm"
                            className="w-full p-1 border border-gray-300 rounded"
                          />
                        </td>
                        <td className="px-4 py-2 border space-x-2">
                          <button
                            onClick={onSaveEdit}
                            disabled={submittingEdit}
                            className={`
                              px-2 py-1 rounded 
                              ${submittingEdit 
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                                : 'bg-green-500 text-white hover:bg-green-600'
                              }
                            `}
                          >
                            💾 Enregistrer
                          </button>

                          <button
                            onClick={onCancelEdit}
                            disabled={submittingEdit}
                            className="px-2 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                          >
                            ❌ Annuler
                          </button>
                        </td>
                      </tr>
                    )
                  }

                  // Mode “affichage normal” (non‐édition)
                  return (
                    <tr key={slot.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2 border">
                        {format(parseISO(slot.startAt), 'yyyy-MM-dd HH:mm')}
                      </td>
                      <td className="px-4 py-2 border">
                        {format(parseISO(slot.endAt), 'yyyy-MM-dd HH:mm')}
                      </td>
                      <td className="px-4 py-2 border space-x-2">
                        <button
                          onClick={() => onClickEdit(slot)}
                          disabled={isTaken}
                          className={`
                            px-2 py-1 rounded 
                            ${isTaken 
                              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                              : 'bg-blue-500 text-white hover:bg-blue-600'
                            }
                          `}
                        >
                          ✏️ Éditer
                        </button>

                        <button
                          onClick={() => onClickDelete(slot.id)}
                          disabled={isTaken}
                          className={`
                            px-2 py-1 rounded 
                            ${isTaken 
                              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                              : 'bg-red-500 text-white hover:bg-red-600'
                            }
                          `}
                        >
                          🗑 Supprimer
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* --- 2) Formulaire d’ajout d’un nouveau créneau --- */}
        <div className="bg-sea-green-light p-4 rounded-lg">
          <h2 className="text-xl font-medium text-sea-green-dark mb-4">
            Ajouter un nouveau créneau
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-sea-green-dark mb-1">
                  Date de début
                </label>
                <DatePicker
                  selected={form.startAt}
                  onChange={(date) =>
                    setForm((prev) => ({ ...prev, startAt: date as Date }))
                  }
                  showTimeSelect
                  timeIntervals={15}
                  timeFormat="HH:mm"
                  dateFormat="yyyy-MM-dd HH:mm"
                  placeholderText="Sélectionnez date et heure de début"
                  className="w-full p-2 border border-sea-green-dark/30 rounded focus:ring-2 focus:ring-sea-green-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-sea-green-dark mb-1">
                  Date de fin
                </label>
                <DatePicker
                  selected={form.endAt}
                  onChange={(date) =>
                    setForm((prev) => ({ ...prev, endAt: date as Date }))
                  }
                  showTimeSelect
                  timeIntervals={15}
                  timeFormat="HH:mm"
                  dateFormat="yyyy-MM-dd HH:mm"
                  placeholderText="Sélectionnez date et heure de fin"
                  className="w-full p-2 border border-sea-green-dark/30 rounded focus:ring-2 focus:ring-sea-green-accent"
                />
              </div>
            </div>

            {error && (
              <div className="text-red-600 bg-red-100 p-2 rounded">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-sea-green hover:bg-sea-green-accent text-white rounded"
            >
              {submitting ? 'Création…' : 'Créer le créneau'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
