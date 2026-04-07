<script setup lang="ts">
import {
  EVENT_TYPE_LIMITS,
  LOCATION_TYPES,
  type CreateEventTypeInput,
  type CreateEventTypeResponse,
  type LocationType
} from "@/types/eventType";

definePageMeta({
  middleware: "auth"
});

const router = useRouter();

const locationOptions: { value: LocationType; label: string }[] = [
  { value: "GOOGLE_MEET", label: "Google Meet" },
  { value: "ZOOM", label: "Zoom" },
  { value: "IN_PERSON", label: "In Person" }
];

const form = reactive<CreateEventTypeInput>({
  name: "30-min Design Consultation",
  durationMin: 30,
  locationType: "GOOGLE_MEET",
  bufferBeforeMin: 10,
  bufferAfterMin: 10,
  bookingWindowDays: 7
});

const isSubmitting = ref(false);
const submitError = ref("");

const onSubmit = async () => {
  submitError.value = "";
  isSubmitting.value = true;
  try {
    await $fetch<CreateEventTypeResponse>("/api/event-types", {
      method: "POST",
      body: {
        ...form
      }
    });
    await router.push("/dashboard");
  } catch (error: any) {
    submitError.value =
      error?.data?.message ?? "Failed to create event type. Please check your input.";
  } finally {
    isSubmitting.value = false;
  }
};

const onReset = () => {
  form.name = "30-min Design Consultation";
  form.durationMin = 30;
  form.locationType = LOCATION_TYPES[0];
  form.bufferBeforeMin = 10;
  form.bufferAfterMin = 10;
  form.bookingWindowDays = 7;
  submitError.value = "";
};
</script>

<template>
  <section class="frame-page">
    <header class="frame-header">
      <h2>Host Scheduling Setup</h2>
      <p>Configure your event and publish a new scheduling link.</p>
    </header>

    <form class="two-col" @submit.prevent="onSubmit">
      <article class="card form-card">
        <h3>Event Configuration</h3>
        <div class="form-grid">
          <label>
            Event name
            <input
              v-model.trim="form.name"
              type="text"
              required
              :minlength="EVENT_TYPE_LIMITS.nameMinLength"
              :maxlength="EVENT_TYPE_LIMITS.nameMaxLength"
            >
          </label>
          <label>
            Duration (mins)
            <input
              v-model.number="form.durationMin"
              type="number"
              required
              :min="EVENT_TYPE_LIMITS.durationMin"
              :max="EVENT_TYPE_LIMITS.durationMax"
            >
          </label>
          <label>
            Location
            <select v-model="form.locationType" required>
              <option
                v-for="option in locationOptions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </option>
            </select>
          </label>
          <label>
            Booking window (days)
            <input
              v-model.number="form.bookingWindowDays"
              type="number"
              required
              :min="EVENT_TYPE_LIMITS.bookingWindowMin"
              :max="EVENT_TYPE_LIMITS.bookingWindowMax"
            >
          </label>
          <label>
            Buffer before (mins)
            <input
              v-model.number="form.bufferBeforeMin"
              type="number"
              required
              :min="EVENT_TYPE_LIMITS.bufferMin"
              :max="EVENT_TYPE_LIMITS.bufferMax"
            >
          </label>
          <label>
            Buffer after (mins)
            <input
              v-model.number="form.bufferAfterMin"
              type="number"
              required
              :min="EVENT_TYPE_LIMITS.bufferMin"
              :max="EVENT_TYPE_LIMITS.bufferMax"
            >
          </label>
        </div>
        <div class="form-actions">
          <button class="ghost-btn" type="button" @click="onReset">Reset</button>
          <button class="primary-btn" type="submit" :disabled="isSubmitting">
            {{ isSubmitting ? "Creating..." : "Create Event" }}
          </button>
        </div>
        <p v-if="submitError" class="form-error">{{ submitError }}</p>
      </article>

      <article class="card form-card">
        <h3>Weekly Hours</h3>
        <ul class="hours-list">
          <li><span>Monday</span><strong>09:00 - 17:00</strong></li>
          <li><span>Tuesday</span><strong>09:00 - 17:00</strong></li>
          <li><span>Wednesday</span><strong>10:00 - 16:00</strong></li>
          <li><span>Thursday</span><strong>09:00 - 17:00</strong></li>
          <li><span>Friday</span><strong>09:00 - 15:00</strong></li>
        </ul>
      </article>
    </form>

    <section class="three-col">
      <article class="card mini-card">
        <h4>Conflict Filtering</h4>
        <p>Calendar collision checks will be added in the next phase.</p>
      </article>
      <article class="card mini-card">
        <h4>Booking Window</h4>
        <p>Guests can book ahead based on your booking window setting.</p>
      </article>
      <article class="card mini-card">
        <h4>Confirmation Flow</h4>
        <p>Email + calendar invite automation will be expanded next.</p>
      </article>
    </section>
  </section>
</template>
