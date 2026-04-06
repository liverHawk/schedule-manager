import type { Ref } from 'vue'

export type DashboardStatus = 'ready' | 'loading' | 'empty'

export interface StatCardData {
  id: string
  label: string
  value: string
  trend: string
}

export interface ScheduleLink {
  id: string
  name: string
  slug: string
  duration: string
  status: 'ACTIVE' | 'PAUSED'
  bookings: number
}

export interface BookingItem {
  id: string
  title: string
  subtitle: string
}

export interface DashboardPayload {
  stats: StatCardData[]
  scheduleLinks: ScheduleLink[]
  recentBookings: BookingItem[]
}

const READY_DATA: DashboardPayload = {
  stats: [
    { id: 'activeBookings', label: 'Active Bookings', value: '248', trend: '+12% vs last month' },
    { id: 'liveLinks', label: 'Live Links', value: '08', trend: '4 active links' }
  ],
  scheduleLinks: [
    {
      id: 'consultation',
      name: '30-min Design Consultation',
      slug: 'arch.cal/arthur/consult-30',
      duration: '30 mins',
      status: 'ACTIVE',
      bookings: 142
    },
    {
      id: 'siteVisit',
      name: 'Initial Site Visit',
      slug: 'arch.cal/arthur/site-visit',
      duration: '60 mins',
      status: 'ACTIVE',
      bookings: 89
    },
    {
      id: 'feedback',
      name: 'Client Feedback Session',
      slug: 'arch.cal/arthur/feedback',
      duration: '45 mins',
      status: 'PAUSED',
      bookings: 17
    }
  ],
  recentBookings: [
    {
      id: 'planning',
      title: 'Residential Planning Meeting',
      subtitle: 'with Sarah Jenkins • 10:00 AM Today'
    },
    {
      id: 'blueprint',
      title: 'Blueprint Review Session',
      subtitle: 'with Michael Chen • 02:30 PM Today'
    },
    {
      id: 'briefing',
      title: 'Contractor Briefing',
      subtitle: 'with BuildRight Inc • Tomorrow, 09:00 AM'
    }
  ]
}

export function useDashboardData(status: Ref<DashboardStatus> | DashboardStatus) {
  const currentStatus = computed<DashboardStatus>(() => unref(status))

  const data = computed<DashboardPayload>(() => {
    if (currentStatus.value === 'empty') {
      return { ...READY_DATA, scheduleLinks: [], recentBookings: [] }
    }

    if (currentStatus.value === 'loading') {
      return { ...READY_DATA, scheduleLinks: [], recentBookings: [] }
    }

    return READY_DATA
  })

  return {
    data,
    isLoading: computed(() => currentStatus.value === 'loading'),
    isEmpty: computed(() => currentStatus.value === 'empty')
  }
}
