<template>
  <section class="frame-page">
    <header class="frame-header">
      <h2>Guest Booking with Calendar Sync</h2>
      <p>Show connected calendar state while the guest picks a slot.</p>
    </header>

    <section class="sync-layout">
      <article class="card sync-side">
        <h3>Calendar Connection</h3>
        <p>Connect your calendar to avoid conflicts.</p>
        <button type="button" class="primary-btn">Connect Google Calendar</button>
        <button type="button" class="ghost-btn">Connect Outlook</button>
      </article>

      <article class="card sync-main">
        <h3>Appointment Selection</h3>
        <div class="calendar-grid">
          <div v-for="idx in 42" :key="idx" class="cell" />
        </div>
        <div class="sync-note">Conflicts from connected calendars are filtered in real-time.</div>
      </article>
    </section>
  </section>
</template>
