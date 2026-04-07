export const LOCATION_TYPES = ['GOOGLE_MEET', 'ZOOM', 'IN_PERSON'] as const

export type LocationType = (typeof LOCATION_TYPES)[number]

export const EVENT_TYPE_LIMITS = {
  nameMinLength: 3,
  nameMaxLength: 80,
  durationMin: 5,
  durationMax: 480,
  bufferMin: 0,
  bufferMax: 240,
  bookingWindowMin: 1,
  bookingWindowMax: 365
} as const

export interface CreateEventTypeInput {
  name: string
  durationMin: number
  locationType: LocationType
  bufferBeforeMin: number
  bufferAfterMin: number
  bookingWindowDays: number
}

export interface CreateEventTypeResponse {
  id: string
  name: string
  slug: string
}
