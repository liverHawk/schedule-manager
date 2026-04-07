<script setup lang="ts">
definePageMeta({
  middleware: "auth"
});

const route = useRoute();
const slug = computed(() => String(route.params.slug ?? ""));

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("ja-JP", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

const { data, pending, error } = await useFetch<{
  id: string;
  name: string;
  slug: string;
  bookings: Array<{
    id: string;
    guestName: string;
    guestEmail: string;
    guestTimezone: string;
    status: string;
    startAt: string;
    endAt: string;
  }>;
}>(() => `/api/dashboard/link/${slug.value}`);
</script>

<template>
  <section class="dashboard-page">
    <header class="dashboard-heading">
      <div>
        <h2>Link Schedules</h2>
        <p v-if="data">{{ data.name }} (/book/{{ data.slug }})</p>
      </div>
      <NuxtLink to="/dashboard">Back to Dashboard</NuxtLink>
    </header>

    <section class="card section-card">
      <p v-if="pending">読み込み中...</p>
      <p v-else-if="error">リンク情報を取得できませんでした。</p>
      <div v-else-if="data && data.bookings.length === 0" class="empty-state">
        <p>このリンクの提出スケジュールはまだありません。</p>
      </div>
      <table v-else-if="data" class="links-table">
        <thead>
          <tr>
            <th>Guest</th>
            <th>Email</th>
            <th>Timezone</th>
            <th>Status</th>
            <th>Start</th>
            <th>End</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in data.bookings" :key="item.id">
            <td>{{ item.guestName }}</td>
            <td>{{ item.guestEmail }}</td>
            <td>{{ item.guestTimezone }}</td>
            <td>{{ item.status }}</td>
            <td>{{ formatDateTime(item.startAt) }}</td>
            <td>{{ formatDateTime(item.endAt) }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </section>
</template>
