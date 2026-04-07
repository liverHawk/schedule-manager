<script setup lang="ts">
definePageMeta({
    middleware: 'auth',
});
import { useDashboardData } from '@/composables/useDashboardData';

const { data, isLoading } = useDashboardData('ready');
</script>

<template>
    <section class="dashboard-page">
    <header class="dashboard-heading">
      <div>
        <h2>Welcome back, Arthur</h2>
        <p>Here is your architectural schedule for the week.</p>
      </div>
      <div class="avatars">
        <span />
        <span />
        <small>+12</small>
      </div>
    </header>

    <section class="kpi-grid">
      <DashboardStatCard
        v-for="item in data.stats"
        :key="item.id"
        :label="item.label"
        :value="item.value"
        :trend="item.trend"
      />
      <DashboardConnectedAccountsCard />
    </section>

    <DashboardSchedulingLinksTable :links="data.scheduleLinks" :is-loading="isLoading" />

    <section class="bottom-grid">
      <DashboardRecentBookingsCard :bookings="data.recentBookings" :is-loading="isLoading" />
      <DashboardPromoBanner />
    </section>
  </section>
</template>