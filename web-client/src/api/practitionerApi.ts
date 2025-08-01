// src/api/practitionerApi.ts

import axios from 'axios'

export interface AvailabilitySlotDto {
  startAt: string // ISO
  endAt: string   // ISO
}

export interface PractitionerCreateDto {
  speciality: string
  bio: string
  timezone: string
  photo?: File
  availabilitySlots: AvailabilitySlotDto[]
}

/**
 * Ce DTO correspond à la donnée renvoyée par GET /api/practitioners/{id}
 * ou par la collection GET /api/practitioners.
 */
export interface PractitionerReadDto {
  id: number
  user: {
    id: number
    email: string
    nom: string
    prenom: string
  }
  speciality: string
  bio: string
  photoUrl?: string
  timezone: string
  // Optionnel : si vous avez des créneaux sub‐resources embarquées
  // availabilitySlots?: { id: number; startAt: string; endAt: string }[]
}

/**
 * Crée un praticien (POST /api/practitioners).
 * Si `body.photo` est fourni, envoie un FormData; sinon envoie du JSON.
 */
export const createPractitioner = async (
  body: PractitionerCreateDto
): Promise<PractitionerReadDto> => {
  const hasFile = !!body.photo

  if (hasFile) {
    const form = new FormData()
    form.append('speciality', body.speciality)
    form.append('bio', body.bio)
    form.append('timezone', body.timezone)
    form.append('photo', body.photo!)
    form.append('availabilitySlots', JSON.stringify(body.availabilitySlots))

    const res = await axios.post<PractitionerReadDto>(
      '/api/practitioners',
      form,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    )
    return res.data
  } else {
    const payload = {
      speciality: body.speciality,
      bio: body.bio,
      timezone: body.timezone,
      availabilitySlots: body.availabilitySlots,
    }
    const res = await axios.post<PractitionerReadDto>(
      '/api/practitioners',
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/ld+json',
        },
      }
    )
    return res.data
  }
}

/**
 * Récupère la liste de tous les praticiens (GET /api/practitioners).
 * API Platform renvoie un objet Hydra contenant "hydra:member" (tableau de Practitioners).
 */
export const fetchAllPractitioners = async (): Promise<PractitionerReadDto[]> => {
  const response = await axios.get<{ 'hydra:member': PractitionerReadDto[] }>(
    '/api/practitioners',
    {
      headers: { Accept: 'application/ld+json' },
    }
  )
  return response.data['hydra:member']
}

/**
 * Récupère un praticien par son ID (GET /api/practitioners/{id}).
 */
export const fetchPractitionerById = async (
  practitionerId: number
): Promise<PractitionerReadDto> => {
  const response = await axios.get<PractitionerReadDto>(`/api/practitioners/${practitionerId}`, {
    headers: { Accept: 'application/ld+json' },
  })
  return response.data
}

/**
 * Met à jour un praticien existant (PUT /api/practitioners/{id}).
 * Vous pouvez, si besoin, envoyer en JSON ou FormData si vous changez la photo.
 */
export const updatePractitioner = async (
  practitionerId: number,
  body: PractitionerCreateDto
): Promise<PractitionerReadDto> => {
  const hasFile = !!body.photo
  if (hasFile) {
    const form = new FormData()
    form.append('speciality', body.speciality)
    form.append('bio', body.bio)
    form.append('timezone', body.timezone)
    form.append('photo', body.photo!)
    form.append('availabilitySlots', JSON.stringify(body.availabilitySlots))

    const res = await axios.put<PractitionerReadDto>(
      `/api/practitioners/${practitionerId}`,
      form,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    )
    return res.data
  } else {
    const payload = {
      speciality: body.speciality,
      bio: body.bio,
      timezone: body.timezone,
      availabilitySlots: body.availabilitySlots,
    }
    const res = await axios.put<PractitionerReadDto>(
      `/api/practitioners/${practitionerId}`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/ld+json',
        },
      }
    )
    return res.data
  }
}

/**
 * Supprime un praticien (DELETE /api/practitioners/{id}).
 */
export const deletePractitioner = async (practitionerId: number): Promise<void> => {
  await axios.delete(`/api/practitioners/${practitionerId}`)
}
