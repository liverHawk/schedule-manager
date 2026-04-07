import type { EventTypeModel } from "@/generated/prisma/models"

export type DashboardStatus = 'ready' | 'loading' | 'empty'

export interface StatCardData {
  id: 'activeBookings' | 'liveLinks'
  label: string
  value: string
  trend: string
}

export interface ScheduleLink {
  id: EventTypeModel['id']
  name: EventTypeModel['name']
  slug: EventTypeModel['slug']
  publicPath: string
  durationMin: EventTypeModel['durationMin']
  status: EventTypeModel['status']
  bookings: number
}

export interface BookingItem {
  id: string
  guestName: string
  guestEmail: string
  eventTypeName: string
  eventTypeSlug: string
  status: string
  startAt: string // APIがISO文字列で返すため
}

export interface DashboardApiResponse {
  stats: {
    activeBookings: number
    liveLinks: number
  }
  scheduleLinks: ScheduleLink[]
  recentBookings: BookingItem[]
}

export interface DashboardPayload {
  stats: StatCardData[]
  scheduleLinks: ScheduleLink[]
  recentBookings: BookingItem[]
}