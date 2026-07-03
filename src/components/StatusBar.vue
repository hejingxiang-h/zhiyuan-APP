<template>
  <div class="status-bar">
    <span class="status-bar__time">{{ time }}</span>
    <div class="status-bar__icons">
      <div class="status-bar__signal"></div>
      <div class="status-bar__battery"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ time?: string }>()
</script>

<style scoped>
.status-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 40px;
  padding: 0 24px;
  background: transparent;
}
.status-bar__time {
  font-size: var(--font-size-base);
  font-weight: 600;
  color: var(--color-text-primary);
}
.status-bar__icons {
  display: flex;
  align-items: center;
  gap: 6px;
}
.status-bar__signal {
  width: 16px;
  height: 10px;
  border: 1.5px solid var(--color-text-primary);
  border-radius: 2px;
  background: transparent;
}
.status-bar__battery {
  width: 22px;
  height: 11px;
  border: 1.5px solid var(--color-text-primary);
  border-radius: 3px;
  background: var(--color-white);
}
</style>
