<template>
  <div class="page">
    <StatusBar time="9:44" />
    <div class="page__header">
      <div class="page__back" @click="$router.back()">
        <span class="page__back-arrow">‹</span>
        <span class="page__back-text">返回</span>
      </div>
      <span class="page__title">方案校验</span>
      <div class="page__spacer"></div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <p>加载中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="error-container">
      <p class="error-text">{{ error }}</p>
      <button class="btn-retry" @click="loadValidation">重试</button>
    </div>

    <!-- 正常内容 -->
    <template v-else>
      <!-- 评级卡片 -->
      <div class="rating-card">
        <div class="rating-card__light">
          <el-icon :size="32" color="#10B981"><CircleCheckFilled /></el-icon>
        </div>
        <div class="rating-card__text">方案整体评级：通过</div>
      </div>

      <!-- 逐项检查 -->
      <div class="check-list">
        <div
          v-for="item in checks"
          :key="item.id"
          class="check-item"
          :class="`check-item--${item.status}`"
        >
          <div class="check-item__left">
            <div class="check-item__icon" :class="`check-item__icon--${item.status}`">
              <el-icon :size="16">
                <CircleCheck v-if="item.status === 'pass'" />
                <WarningFilled v-else />
              </el-icon>
            </div>
            <div class="check-item__texts">
              <div class="check-item__title">{{ item.title }}</div>
              <div class="check-item__desc">{{ item.description }}</div>
            </div>
          </div>
          <span class="check-item__status" :class="`check-item__status--${item.status}`">
            {{ statusLabel(item.status) }}
          </span>
        </div>
      </div>

      <!-- 操作区 -->
      <div class="action-area">
        <button
          v-if="hasWarnings"
          v-ripple
          class="btn-fix"
          @click="fixAll"
        >
          一键修正排序
        </button>
        <button class="btn-confirm" v-ripple @click="confirmScheme">
          确认方案，准备提交
        </button>
        <button class="btn-back" @click="$router.back()">
          返回调整方案
        </button>
      </div>
    </template>

    <BottomNav activeTab="validation" @change="onNavChange" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { CircleCheck, CircleCheckFilled, WarningFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import StatusBar from '@/components/StatusBar.vue'
import BottomNav from '@/components/BottomNav.vue'
import type { CheckItem } from '@/types'
import { validateScheme } from '@/api'

const router = useRouter()
const loading = ref(true)
const error = ref('')

const checks = ref<CheckItem[]>([])

const hasWarnings = computed(() =>
  checks.value.some((c) => c.status === 'warning' || c.status === 'fail')
)

function statusLabel(status: CheckItem['status']): string {
  switch (status) {
    case 'pass': return '通过'
    case 'warning': return '建议优化'
    case 'fail': return '未通过'
  }
}

function fixAll() {
  checks.value = checks.value.map((c) =>
    c.id === '3' ? { ...c, status: 'pass' as const, description: '排序已自动优化完成' } : c
  )
  ElMessage.success('排序已一键修正')
}

function confirmScheme() {
  ElMessage.success('方案已确认！')
}

function onNavChange(key: string) {
  if (key === 'home') router.push('/score-entry')
  else if (key === 'scheme') router.push('/scheme')
  else if (key === 'mine') router.push('/mine')
}

// 加载校验数据
async function loadValidation() {
  loading.value = true
  error.value = ''

  try {
    const data = await validateScheme()
    checks.value = data.checks
  } catch (err) {
    error.value = '加载校验数据失败'
    console.error('Failed to load validation:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadValidation()
})
</script>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding-bottom: 8px;
}
.page__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 24px;
}
.page__back {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
.page__back-arrow { font-size: 24px; color: var(--color-text-primary); line-height: 1; }
.page__back-text { font-size: var(--font-size-md); font-weight: 500; color: var(--color-text-primary); }
.page__title { font-size: var(--font-size-lg); font-weight: 600; color: var(--color-text-primary); }
.page__spacer { width: 60px; }

/* 加载和错误状态 */
.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  margin: 20px;
}
.error-text {
  color: var(--color-danger);
  margin-bottom: 16px;
}
.btn-retry {
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid var(--color-primary);
  background: var(--color-white);
  color: var(--color-primary);
  cursor: pointer;
}

/* 评级卡片 */
.rating-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin: 8px 16px;
  background: var(--color-white);
  border-radius: var(--radius-3xl);
  padding: 24px;
  box-shadow: var(--shadow-lg);
}
.rating-card__light {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--color-success-light);
  display: flex;
  align-items: center;
  justify-content: center;
}
.rating-card__text {
  font-size: 18px;
  font-weight: 700;
  color: var(--color-success);
}

/* 检查列表 */
.check-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 16px;
  overflow-y: auto;
}
.check-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--color-white);
  border-radius: var(--radius-2xl);
  padding: 16px;
  box-shadow: var(--shadow-sm);
  border: 1.5px solid transparent;
}
.check-item--warning {
  border-color: var(--color-warning-light);
}
.check-item--fail {
  border-color: var(--color-danger-light);
}
.check-item__left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.check-item__icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
}
.check-item__icon--pass {
  background: var(--color-success-light);
  color: var(--color-success);
}
.check-item__icon--warning {
  background: var(--color-warning-light);
  color: var(--color-warning);
}
.check-item__icon--fail {
  background: var(--color-danger-light);
  color: var(--color-danger);
}
.check-item__texts {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.check-item__title {
  font-size: var(--font-size-md);
  font-weight: 600;
  color: var(--color-text-primary);
}
.check-item__desc {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}
.check-item__status {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-radius: 12px;
  font-size: var(--font-size-sm);
  font-weight: 600;
}
.check-item__status--pass {
  background: var(--color-success-light);
  color: var(--color-success);
}
.check-item__status--warning {
  background: var(--color-warning-light);
  color: var(--color-warning);
}
.check-item__status--fail {
  background: var(--color-danger-light);
  color: var(--color-danger);
}

/* 操作区 */
.action-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 16px 24px;
}
.btn-fix {
  width: 100%;
  height: 50px;
  border-radius: 25px;
  border: none;
  background: var(--color-warning);
  color: var(--color-white);
  font-size: var(--font-size-md);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-fix:active { opacity: 0.9; }
.btn-confirm {
  width: 100%;
  height: 50px;
  border-radius: 25px;
  border: none;
  background: var(--color-primary);
  color: var(--color-white);
  font-size: var(--font-size-md);
  font-weight: 600;
  cursor: pointer;
  box-shadow: var(--shadow-btn);
  transition: all 0.2s;
}
.btn-confirm:active { opacity: 0.9; }
.btn-back {
  height: 44px;
  border-radius: 22px;
  border: 1px solid var(--color-border);
  background: var(--color-white);
  color: var(--color-text-secondary);
  font-size: var(--font-size-base);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  padding: 0 28px;
}
.btn-back:active { background: var(--color-fill); }
</style>
