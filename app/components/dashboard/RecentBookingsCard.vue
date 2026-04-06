<script setup lang="ts">
import type { BookingItem } from '~/composables/useDashboardData'

defineProps<{
  bookings: BookingItem[]
  isLoading: boolean
}>()
</script>

<template>
  <section class="card section-card bookings-card">
    <header class="section-head">
      <h2>Recent Bookings</h2>
      <small>LAST 24 HOURS</small>
    </header>

    <div v-if="isLoading" class="placeholder-stack">
      <div v-for="index in 3" :key="index" class="loading-row compact" />
    </div>

    <div v-else-if="bookings.length === 0" class="empty-state">
      <p>No bookings in this period.</p>
      <small>Your new appointments will show up here.</small>
    </div>

    <ul v-else class="booking-list">
      <li v-for="item in bookings" :key="item.id">
        <span class="booking-icon" />
        <div>
          <p class="table-title">{{ item.title }}</p>
          <small>{{ item.subtitle }}</small>
        </div>
      </li>
    </ul>
  </section>
</template>
