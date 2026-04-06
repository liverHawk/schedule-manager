<template>
  <section class="frame-page">
    <header class="frame-header">
      <h2>Host Scheduling Setup</h2>
      <p>Configure event type, availability, and meeting rules.</p>
    </header>

    <section class="two-col">
      <article class="card form-card">
        <h3>Event Configuration</h3>
        <div class="form-grid">
          <label>Event name <input type="text" value="30-min Design Consultation" readonly></label>
          <label>Duration <input type="text" value="30 mins" readonly></label>
          <label>Location <input type="text" value="Google Meet" readonly></label>
          <label>Buffer time <input type="text" value="10 mins" readonly></label>
        </div>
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
    </section>

    <section class="three-col">
      <article class="card mini-card"><h4>Conflict Filtering</h4><p>Google + Outlook collisions blocked.</p></article>
      <article class="card mini-card"><h4>Booking Window</h4><p>Guests can book 7 days ahead.</p></article>
      <article class="card mini-card"><h4>Confirmation Flow</h4><p>Email + calendar invite automation.</p></article>
    </section>
  </section>
</template>
