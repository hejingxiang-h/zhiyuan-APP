<template>
  <div class="app-shell">
    <router-view v-slot="{ Component, route }">
      <transition :name="transitionName" mode="out-in">
        <component :is="Component" :key="route.path" />
      </transition>
    </router-view>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const transitionName = ref('slide-left')

// 根据路由顺序决定过渡方向
const routeOrder = ['/score-entry', '/rank-result', '/preferences', '/scheme', '/validation']

watch(
  () => router.currentRoute.value.path,
  (to, from) => {
    const toIdx = routeOrder.indexOf(to)
    const fromIdx = routeOrder.indexOf(from)
    transitionName.value = toIdx > fromIdx ? 'slide-left' : 'slide-right'
  }
)
</script>

<style>
/* ===== 页面过渡动画 ===== */
.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.3s ease;
}

.slide-left-enter-from {
  transform: translateX(30px);
  opacity: 0;
}
.slide-left-leave-to {
  transform: translateX(-30px);
  opacity: 0;
}

.slide-right-enter-from {
  transform: translateX(-30px);
  opacity: 0;
}
.slide-right-leave-to {
  transform: translateX(30px);
  opacity: 0;
}
</style>
