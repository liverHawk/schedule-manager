<template>
  <section class="frame-page">
    <header class="frame-header">
      <h2>Guest Booking with Calendar Sync (Expanded)</h2>
      <p>Large variant with richer account status and summary panel.</p>
    </header>

    <section class="sync-layout">
      <article class="card sync-side">
        <h3>Connected Accounts</h3>
        <ul class="connected-list dark">
          <li><span class="account-icon" /> Google Workspace</li>
          <li><span class="account-icon secondary" /> Microsoft 365</li>
        </ul>
        <p class="sync-note">Busy slots are hidden from the guest calendar.</p>
      </article>

      <article class="card sync-main">
        <h3>Pick a Date and Time</h3>
        <div class="calendar-grid compact">
          <div v-for="idx in 56" :key="idx" class="cell" />
        </div>
        <div class="selection-summary">
          <strong>Selected:</strong> Thu, 14 May · 15:00 - 15:30
        </div>
      </article>
    </section>
  </section>
</template>
