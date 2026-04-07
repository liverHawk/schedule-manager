import type { Ref } from 'vue'
import type { DashboardStatus, DashboardApiResponse, DashboardPayload } from '@/types/dashboard'

export function useDashboardData(_status?: Ref<DashboardStatus> | DashboardStatus) {
  const { data: raw, pending } = useFetch<DashboardApiResponse>('/api/dashboard')

  const data = computed<DashboardPayload>(() => {
    const source = raw.value
    if (!source) {
        return {
            stats: [],
            scheduleLinks: [],
            recentBookings: []
        }
    }

    return {
      stats: [
        {
          id: 'activeBookings',
          label: 'Active Bookings',
          value: String(source.stats.activeBookings),
          trend: ''
        },
        {
          id: 'liveLinks',
          label: 'Live Links',
          value: String(source.stats.liveLinks).padStart(2, '0'),
          trend: `${source.stats.liveLinks} active links`
        }
      ],
      scheduleLinks: source.scheduleLinks,
      recentBookings: source.recentBookings
    }
  })

  return {
    data,
    isLoading: computed(() => pending.value),
    isEmpty: computed(
      () =>
        !pending.value &&
        data.value.scheduleLinks.length === 0 &&
        data.value.recentBookings.length === 0
    )
  }
}