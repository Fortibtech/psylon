// src/pages/practitioner/AppointmentsPage.tsx

import React, { useEffect, useState } from 'react'
import {
  fetchAppointments,
  updateAppointmentStatus,
  Appointment,
} from '../../api/appointmentApi'
import { useAuth } from '../../context/AuthContext'
import { format, parseISO } from 'date-fns'

const AppointmentsPage: React.FC = () => {
  const { practitioner } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  // Dès que le praticien est disponible, on charge les RDV
  useEffect(() => {
    if (!practitioner) return
    loadAppointments()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practitioner])

  const loadAppointments = async () => {
    if (!practitioner) return
    setLoading(true)
    try {
      const data = await fetchAppointments(practitioner.id)
      setAppointments(data)
    } catch (err) {
      console.error('Erreur fetch appointments :', err)
      setAppointments([])
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (
    id: number,
    newStatus: 'CONFIRMED' | 'CANCELLED' | 'DONE'
  ) => {
    try {
      const updated = await updateAppointmentStatus(id, newStatus)
      setAppointments((prev) =>
        prev.map((a) => (a.id === updated.id ? updated : a))
      )
    } catch (err) {
      console.error('Erreur update appointment :', err)
      alert('Impossible de mettre à jour le rendez-vous.')
    }
  }

  if (loading) {
    return <div className="p-4">Chargement des rendez-vous…</div>
  }

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h2 className="text-2xl font-semibold text-sea-green-dark mb-4">
        Mes rendez-vous
      </h2>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white shadow rounded-lg">
          <thead>
            <tr className="bg-sea-green-light">
              <th className="px-4 py-2 text-left text-gray-700">Créneau</th>
              <th className="px-4 py-2 text-left text-gray-700">Patient</th>
              <th className="px-4 py-2 text-left text-gray-700">Description</th>
              <th className="px-4 py-2 text-left text-gray-700">Statut</th>
              <th className="px-4 py-2 text-left text-gray-700">Action</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((app) => (
              <tr key={app.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2">
                  {format(parseISO(app.startAt), 'yyyy-MM-dd HH:mm')} –{' '}
                  {format(parseISO(app.endAt), 'HH:mm')}
                </td>
                <td className="px-4 py-2">
                  {app.patient.prenom} {app.patient.nom}
                </td>
                <td className="px-4 py-2">{app.description}</td>
                <td className="px-4 py-2 capitalize">{app.status.toLowerCase()}</td>
                <td className="px-4 py-2 space-x-2">
                  {app.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => handleStatusChange(app.id, 'CONFIRMED')}
                        className="px-2 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                      >
                        Confirmer
                      </button>
                      <button
                        onClick={() => handleStatusChange(app.id, 'CANCELLED')}
                        className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                      >
                        Annuler
                      </button>
                    </>
                  )}
                  {app.status === 'CONFIRMED' && (
                    <button
                      onClick={() => handleStatusChange(app.id, 'CANCELLED')}
                      className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      Annuler
                    </button>
                  )}
                  {['CANCELLED', 'DONE'].includes(app.status) && (
                    <span className="text-gray-500">—</span>
                  )}
                </td>
              </tr>
            ))}

            {appointments.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-2 text-center text-gray-500">
                  Aucun rendez-vous pour l’instant.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AppointmentsPage
