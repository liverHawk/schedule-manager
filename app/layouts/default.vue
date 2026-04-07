<script setup lang="ts">
const route = useRoute()

const sideNavItems = [
  { label: '1. Landing & Login', to: '/tmp/landing-login' },
  { label: '2. Dashboard', to: '/tmp/' },
  { label: '3. Host Scheduling Setup', to: '/tmp/host-scheduling-setup' },
  { label: '4. Guest Grid Selection', to: '/tmp/guest-booking-grid-selection' },
  { label: '5. Guest Grid Selection V2', to: '/tmp/guest-booking-grid-selection-v2' },
  { label: '6. Guest Calendar Sync', to: '/tmp/guest-booking-with-calendar-sync' },
  { label: '7. Guest Calendar Sync V2', to: '/tmp/guest-booking-with-calendar-sync-v2' }
]

const topNavItems = [
  { label: 'All Frames', to: '/tmp/landing-login' },
  { label: 'Dashboard', to: '/tmp/' },
  { label: 'Host Setup', to: '/tmp/host-scheduling-setup' }
]

const isActive = (to: string) => route.path === to
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand">Architect's Calendar</div>
      <nav class="top-nav">
        <NuxtLink
          v-for="item in topNavItems"
          :key="item.label"
          :to="item.to"
          :class="{ active: isActive(item.to) }"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
      <div class="search-box">Search events...</div>
    </header>

    <div class="layout-body">
      <aside class="sidebar">
        <div class="sidebar-heading">
          <h1>Management</h1>
          <small>Scheduling Engine</small>
        </div>

        <nav class="side-nav">
          <NuxtLink
            v-for="item in sideNavItems"
            :key="item.label"
            :to="item.to"
            :class="{ active: isActive(item.to) }"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>

        <NuxtLink class="create-link-btn" to="/host/scheduling/setup">Create Link</NuxtLink>
      </aside>

      <main class="content">
        <slot />
      </main>
    </div>
  </div>
</template>
