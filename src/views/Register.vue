<template>
  <!-- 注册页已合并至登录页，自动跳转 -->
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
onMounted(() => {
  router.replace({ path: '/login', query: { tab: 'register' } })
})
</script>
