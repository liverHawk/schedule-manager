<script setup lang="ts">
defineProps<{
  label: string
  value: string
  trend: string
}>()
</script>

<template>
  <article class="card stat-card">
    <header class="stat-card-header">
      <span class="mini-icon" />
      <p class="trend">{{ trend }}</p>
    </header>
    <p class="stat-label">{{ label }}</p>
    <p class="stat-value">{{ value }}</p>
  </article>
</template>
