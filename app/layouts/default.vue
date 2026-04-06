<script setup lang="ts">
const route = useRoute()

const sideNavItems = [
  { label: 'Dashboard', to: '/' },
  { label: 'Calendar Links', to: '/settings' },
  { label: 'Integrations', to: '/settings' }
]

const topNavItems = [
  { label: 'Dashboard', to: '/' },
  { label: 'Settings', to: '/settings' }
]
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
          :class="{ active: route.path === item.to }"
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
            :class="{ active: route.path === item.to }"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>

        <button class="create-link-btn" type="button">Create Link</button>
      </aside>

      <main class="content">
        <slot />
      </main>
    </div>
  </div>
</template>
