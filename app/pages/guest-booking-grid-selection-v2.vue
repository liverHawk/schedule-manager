<template>
  <section class="frame-page">
    <header class="frame-header">
      <h2>Guest Booking - Calendar Grid Selection (Compact)</h2>
      <p>Dense layout variant with faster slot browsing.</p>
    </header>

    <section class="booking-grid-layout compact">
      <article class="card timezone-card">
        <h3>Filters</h3>
        <p>Time zone: Asia/Tokyo</p>
        <p>Duration: 30 mins</p>
      </article>

      <article class="card calendar-card">
        <div class="calendar-head">
          <h3>Weekly Calendar</h3>
          <p>Mon - Sun</p>
        </div>
        <div class="calendar-grid compact">
          <div v-for="idx in 49" :key="idx" class="cell" />
        </div>
      </article>

      <article class="card slots-card">
        <h3>Suggested Times</h3>
        <ul>
          <li>11:00</li>
          <li>11:30</li>
          <li>15:00</li>
          <li>15:30</li>
          <li>16:00</li>
          <li>16:30</li>
        </ul>
      </article>
    </section>
  </section>
</template>
