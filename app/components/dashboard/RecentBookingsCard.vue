<script setup lang="ts">
import type { BookingItem } from '@/types/dashboard'

const formatStartAt = (date: Date) =>
  date.toLocaleString('ja-JP', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

const props = defineProps<{
  bookings: BookingItem[]
  isLoading: boolean
}>()

const groupedBookings = computed(() => {
  const groups = new Map<string, { name: string; items: BookingItem[] }>()
  for (const booking of props.bookings) {
    const key = booking.eventTypeSlug
    if (!groups.has(key)) {
      groups.set(key, { name: booking.eventTypeName, items: [] })
    }
    groups.get(key)!.items.push(booking)
  }
  return Array.from(groups.entries()).map(([slug, group]) => ({
    slug,
    name: group.name,
    items: group.items
  }))
})
</script>

<template>
  <section class="card section-card bookings-card">
    <header class="section-head">
      <h2>Submitted Schedules</h2>
      <small>UP TO 100 ITEMS</small>
    </header>

    <div v-if="props.isLoading" class="placeholder-stack">
      <div v-for="index in 3" :key="index" class="loading-row compact" />
    </div>

    <div v-else-if="props.bookings.length === 0" class="empty-state">
      <p>提出されたスケジュールはまだありません。</p>
      <small>予約が作成されるとここに表示されます。</small>
    </div>

    <div v-else class="placeholder-stack">
      <section v-for="group in groupedBookings" :key="group.slug">
        <header class="section-head">
          <h3>{{ group.name }}</h3>
          <small>
            /book/{{ group.slug }}
            <NuxtLink :to="`/dashboard/link/${group.slug}`">一覧を見る</NuxtLink>
          </small>
        </header>
        <table class="links-table">
          <thead>
            <tr>
              <th>Guest</th>
              <th>Email</th>
              <th>Status</th>
              <th>Submitted At</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in group.items" :key="item.id">
              <td>{{ item.guestName }}</td>
              <td>{{ item.guestEmail }}</td>
              <td>{{ item.status }}</td>
              <td>{{ formatStartAt(new Date(item.startAt)) }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </section>
</template>
