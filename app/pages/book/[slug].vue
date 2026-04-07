<script setup lang="ts">
import { useAuth } from "@/composables/useAuth";

const route = useRoute();
const slug = computed(() => String(route.params.slug ?? ""));
const returnTo = computed(() => `/book/${slug.value}`);
const googleLoginHref = computed(
  () => `/api/auth/google?returnTo=${encodeURIComponent(returnTo.value)}`
);

const { user, loggedIn, fetchUser } = useAuth();

const startAtLocal = ref("");
const guestTimezone = ref("Asia/Tokyo");
const bookingMessage = ref("");
const isSubmitting = ref(false);

const { data, pending, error } = await useFetch<{
  id: string;
  name: string;
  slug: string;
  durationMin: number;
  hostName: string;
}>(
  () => `/api/book/${slug.value}`
);

onMounted(async () => {
  await fetchUser();
  if (typeof Intl !== "undefined") {
    guestTimezone.value = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Tokyo";
  }
});

const submitBooking = async () => {
  if (!data.value || !startAtLocal.value) return;
  isSubmitting.value = true;
  bookingMessage.value = "";
  try {
    const startAt = new Date(startAtLocal.value);
    await $fetch("/api/bookings", {
      method: "POST",
      body: {
        eventTypeId: data.value.id,
        startAt: startAt.toISOString(),
        guestTimezone: guestTimezone.value
      }
    });
    bookingMessage.value = "予約を保存しました。";
  } catch (err: any) {
    bookingMessage.value = err?.data?.message ?? "予約の保存に失敗しました。";
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <section class="frame-page">
    <article class="card">
      <p v-if="pending">読み込み中...</p>
      <p v-else-if="error">リンクが見つかりませんでした。</p>
      <template v-else-if="data">
        <h2>{{ data.name }}</h2>
        <p>Host: {{ data.hostName }}</p>
        <p>Duration: {{ data.durationMin }} mins</p>

        <div v-if="!loggedIn">
          <p>予約するには Google ログインが必要です。</p>
          <a :href="googleLoginHref">Googleでログイン</a>
        </div>

        <form v-else @submit.prevent="submitBooking" class="booking-form">
          <p>Guest: {{ user?.name }} ({{ user?.email }})</p>
          <label>
            Start time
            <input v-model="startAtLocal" type="datetime-local" required />
          </label>
          <label>
            Timezone
            <input v-model="guestTimezone" type="text" required />
          </label>
          <button type="submit" :disabled="isSubmitting">
            {{ isSubmitting ? "Saving..." : "予約を保存" }}
          </button>
        </form>
        <p v-if="bookingMessage">{{ bookingMessage }}</p>
      </template>
    </article>
  </section>
</template>
