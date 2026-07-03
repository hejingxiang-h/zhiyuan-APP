<template>
  <div class="scheme-card" :class="`scheme-card--${scheme.tier}`">
    <div class="scheme-card__left">
      <div class="scheme-card__school">{{ scheme.schoolName }}</div>
      <div class="scheme-card__major">{{ scheme.majorName }}</div>
      <div class="scheme-card__reasons">
        <span
          v-for="(reason, idx) in scheme.reasons"
          :key="idx"
          class="scheme-card__reason"
          :class="`scheme-card__reason--${reason.type}`"
        >
          {{ reason.text }}
        </span>
      </div>
    </div>
    <div class="scheme-card__right">
      <div class="scheme-card__prob" :class="`text-${tierColor}`">{{ scheme.probability }}%</div>
      <span class="scheme-card__tag" :class="`scheme-card__tag--${scheme.tier}`">
        {{ tierLabel }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { SchemeItem } from '@/types'

const props = defineProps<{ scheme: SchemeItem }>()

const tierLabel = computed(() => {
  switch (props.scheme.tier) {
    case 'chong': return '冲刺'
    case 'wen': return '稳妥'
    case 'bao': return '保底'
  }
})

const tierColor = computed(() => {
  switch (props.scheme.tier) {
    case 'chong': return 'danger'
    case 'wen': return 'warning'
    case 'bao': return 'success'
  }
})
</script>

<style scoped>
.scheme-card {
  display: flex;
  width: 100%;
  background: var(--color-white);
  border-radius: var(--radius-2xl);
  padding: 16px;
  gap: 12px;
  align-items: center;
  box-shadow: var(--shadow-sm);
  transition: all 0.2s ease;
}
.scheme-card:active {
  transform: scale(0.98);
  box-shadow: var(--shadow-md);
}
.scheme-card--chong {
  border-left: 3px solid var(--color-danger);
}
.scheme-card--wen {
  border-left: 3px solid var(--color-warning);
}
.scheme-card--bao {
  border-left: 3px solid var(--color-success);
}
.scheme-card__left {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.scheme-card__school {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-primary);
}
.scheme-card__major {
  font-size: 13px;
  color: var(--color-text-secondary);
}
.scheme-card__reasons {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.scheme-card__reason {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: var(--radius-sm);
  font-size: var(--font-size-xs);
  font-weight: 500;
}
.scheme-card__reason--danger { background: var(--color-danger-light); color: var(--color-danger); }
.scheme-card__reason--warning { background: var(--color-warning-light); color: var(--color-warning); }
.scheme-card__reason--success { background: var(--color-success-light); color: var(--color-success); }
.scheme-card__reason--info { background: var(--color-primary-light); color: var(--color-primary); }
.scheme-card__right {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.scheme-card__prob {
  font-size: 24px;
  font-weight: 700;
}
.scheme-card__tag {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 11px;
  font-size: var(--font-size-xs);
  font-weight: 600;
}
.scheme-card__tag--chong { background: var(--color-danger-light); color: var(--color-danger); }
.scheme-card__tag--wen { background: var(--color-warning-light); color: var(--color-warning); }
.scheme-card__tag--bao { background: var(--color-success-light); color: var(--color-success); }
</style>
