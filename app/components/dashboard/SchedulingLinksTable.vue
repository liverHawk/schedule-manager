<script setup lang="ts">
import type { ScheduleLink } from '@/types/dashboard'

defineProps<{
  links: ScheduleLink[]
  isLoading: boolean
}>()
</script>

<template>
  <section class="card section-card">
    <header class="section-head">
      <h2>Scheduling Links</h2>
      <NuxtLink to="/host/scheduling/setup">Create new link</NuxtLink>
    </header>

    <div v-if="isLoading" class="placeholder-stack">
      <div v-for="index in 3" :key="index" class="loading-row" />
    </div>

    <div v-else-if="links.length === 0" class="empty-state">
      <p>No scheduling links yet.</p>
      <small>Create your first link to start collecting bookings.</small>
    </div>

    <table v-else class="links-table">
      <thead>
        <tr>
          <th>Link Name</th>
          <th>Duration</th>
          <th>Status</th>
          <th>Total Bookings</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="link in links" :key="link.id">
          <td>
            <p class="table-title">{{ link.name }}</p>
            <small>{{ link.slug }}</small>
          </td>
          <td>{{ link.durationMin }} mins</td>
          <td>
            <span class="badge" :class="link.status === 'ACTIVE' ? 'active' : 'paused'">
              {{ link.status }}
            </span>
          </td>
          <td>{{ link.bookings }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
