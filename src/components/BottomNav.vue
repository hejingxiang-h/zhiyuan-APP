<template>
  <div class="bottom-nav">
    <div class="bottom-nav__pill">
      <div
        v-for="tab in tabs"
        :key="tab.key"
        class="bottom-nav__tab"
        :class="{ 'bottom-nav__tab--active': tab.key === activeTab }"
        @click="$emit('change', tab.key)"
      >
        <el-icon :size="18">
          <component :is="tab.icon" />
        </el-icon>
        <span class="bottom-nav__label">{{ tab.label }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { HomeFilled, DataLine, Checked, User } from '@element-plus/icons-vue'
import type { Component } from 'vue'

interface NavTab {
  key: string
  label: string
  icon: Component
}

defineProps<{ activeTab: string }>()
defineEmits<{ change: [key: string] }>()

const tabs: NavTab[] = [
  { key: 'home', label: '首页', icon: HomeFilled },
  { key: 'scheme', label: '方案', icon: DataLine },
  { key: 'validation', label: '校验', icon: Checked },
  { key: 'mine', label: '我的', icon: User },
]
</script>

<style scoped>
.bottom-nav {
  width: 100%;
  padding: 8px 12px 12px;
  display: flex;
  justify-content: center;
}
.bottom-nav__pill {
  display: flex;
  width: 100%;
  height: 62px;
  background: var(--color-white);
  border-radius: 36px;
  padding: 4px;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--color-border);
  gap: 2px;
}
.bottom-nav__tab {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  border-radius: 26px;
  color: var(--color-text-tertiary);
  cursor: pointer;
  transition: all 0.2s ease;
}
.bottom-nav__tab--active {
  background: var(--color-primary);
  color: var(--color-white);
}
.bottom-nav__label {
  font-size: var(--font-size-xs);
  font-weight: 500;
}
</style>
