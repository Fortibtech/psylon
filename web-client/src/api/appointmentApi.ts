import axios from 'axios'

export interface Appointment {
  id: number
  startAt: string
  endAt:   string
  description: string
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'DONE'
  patient: {
    id: number
    prenom: string
    nom: string
  }
  practitioner: {
    id: number
    speciality: string
    bio: string
  }
}

export const fetchAppointments = async (
  practitionerId: number
): Promise<Appointment[]> => {
  const url = `/api/appointments?practitioner=/api/practitioners/${practitionerId}`
  const response = await axios.get<{ member: Appointment[] }>(url, {
    headers: {
      Accept: 'application/ld+json',
    },
  })
  return response.data.member ?? []
}

export const createAppointment = async (body: {
  user: string
  practitioner: string
  startAt: string
  endAt: string
  description: string
  status: 'PENDING'
}): Promise<Appointment> => {
  const payload = {
    '@context': '/api/contexts/Appointment',
    '@id': '/api/appointments',
    '@type': 'Appointment',
    user: body.user,
    practitioner: body.practitioner,
    startAt: body.startAt,
    endAt: body.endAt,
    description: body.description,
    status: 'PENDING',
  }
  const response = await axios.post<Appointment>(
    '/api/appointments',
    JSON.stringify(payload),
    {
      headers: {
        'Content-Type': 'application/ld+json',
        Accept: 'application/ld+json',
      },
    }
  )
  return response.data
}

export const updateAppointmentStatus = async (
  appointmentId: number,
  newStatus: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'DONE'
): Promise<Appointment> => {
  const resourceIri = `/api/appointments/${appointmentId}`
  const payload = {
    '@context': '/api/contexts/Appointment',
    '@id': resourceIri,
    '@type': 'Appointment',
    status: newStatus,
  }
  const response = await axios.put<Appointment>(
    resourceIri,
    JSON.stringify(payload),
    {
      headers: {
        'Content-Type': 'application/ld+json',
        Accept: 'application/ld+json',
      },
    }
  )
  return response.data
}

export interface AvailabilitySlot {
  id: number
  startAt: string
  endAt: string
}

export const fetchSlots = async (
  practitionerId: number
): Promise<AvailabilitySlot[]> => {
  const url = `/api/availability_slots?practitioner=/api/practitioners/${practitionerId}`
  const response = await axios.get<{ member: AvailabilitySlot[] }>(url, {
    headers: {
      Accept: 'application/ld+json',
    },
  })
  return response.data.member ?? []
}
