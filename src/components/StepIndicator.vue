<template>
  <div class="step-indicator" :class="`step-indicator--${variant}`">
    <div class="step-indicator__dot"></div>
    <span class="step-indicator__text">{{ text }}</span>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  text: string
  variant?: 'primary' | 'success' | 'warning'
}>()
</script>

<style scoped>
.step-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
}
.step-indicator__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.step-indicator__text {
  font-size: var(--font-size-sm);
  font-weight: 500;
}
.step-indicator--primary .step-indicator__dot { background: var(--color-primary); }
.step-indicator--primary .step-indicator__text { color: var(--color-primary); }
.step-indicator--success .step-indicator__dot { background: var(--color-success); }
.step-indicator--success .step-indicator__text { color: var(--color-success); }
.step-indicator--warning .step-indicator__dot { background: var(--color-warning); }
.step-indicator--warning .step-indicator__text { color: var(--color-warning); }
</style>
