<template>
  <section class="frame-page">
    <header class="frame-header">
      <h2>Guest Booking - Calendar Grid Selection</h2>
      <p>Select your preferred day and time from the weekly grid.</p>
    </header>

    <section class="booking-grid-layout">
      <article class="card timezone-card">
        <h3>Timezone</h3>
        <p>Asia/Tokyo (GMT+9)</p>
        <h3>Duration</h3>
        <p>30 mins</p>
      </article>

      <article class="card calendar-card">
        <div class="calendar-head">
          <h3>May 2026</h3>
          <p>Week view</p>
        </div>
        <div class="calendar-grid">
          <div v-for="idx in 35" :key="idx" class="cell" />
        </div>
      </article>

      <article class="card slots-card">
        <h3>Available Slots</h3>
        <ul>
          <li>09:00</li>
          <li>09:30</li>
          <li>10:00</li>
          <li>13:00</li>
          <li>14:30</li>
        </ul>
      </article>
    </section>
  </section>
</template>
