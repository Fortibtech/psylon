import axios from 'axios'

export interface AvailabilitySlot {
  id: number
  startAt: string
  endAt: string
}

/**
 * GET /api/availability_slots?practitioner=/api/practitioners/{practitionerId}
 */
export const fetchSlots = async (
  userId: number
): Promise<AvailabilitySlot[]> => {
  const url = `/api/availability_slots?practitioner=/api/users/${userId}`
  const response = await axios.get<{ member: AvailabilitySlot[] }>(
    url,
    {
      headers: { Accept: 'application/ld+json' }
    }
  )
  return response.data.member ?? []
}

/**
 * POST /api/availability_slots
 */
export const createSlot = async (
  userId: number,
  startAt: string,
  endAt: string
): Promise<AvailabilitySlot> => {
  const payload = {
    startAt,
    endAt,
    practitioner: `/api/users/${userId}` // ✅ IRI correct
  }

  const response = await axios.post<AvailabilitySlot>(
    '/api/availability_slots',
    payload,
    {
      headers: {
        'Content-Type': 'application/ld+json',
        Accept: 'application/ld+json',
      }
    }
  )

  return response.data
}


/**
 * PUT /api/availability_slots/{id}
 */
export const updateSlot = async (
  slotId: number,
  newStartAt: string,
  newEndAt: string
): Promise<AvailabilitySlot> => {
  const resourceIri = `/api/availability_slots/${slotId}`
  const payload = {
    '@context': '/api/contexts/AvailabilitySlot',
    '@id': resourceIri,
    '@type': 'AvailabilitySlot',
    startAt: newStartAt,
    endAt:   newEndAt,
  }
  const response = await axios.put<AvailabilitySlot>(
    resourceIri,
    JSON.stringify(payload),
    {
      headers: {
        'Content-Type': 'application/ld+json',
        Accept: 'application/ld+json',
      }
    }
  )
  return response.data
}

/**
 * DELETE /api/availability_slots/{id}
 */
export const deleteSlot = async (slotId: number): Promise<void> => {
  await axios.delete(`/api/availability_slots/${slotId}`, {
    headers: { Accept: 'application/ld+json' }
  })
}
