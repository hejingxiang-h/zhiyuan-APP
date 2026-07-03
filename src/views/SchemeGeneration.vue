<template>
  <div class="page">
    <StatusBar time="9:43" />
    <div class="page__header">
      <span class="page__title">我的志愿方案</span>
      <button class="btn-export">
        <el-icon :size="14"><Download /></el-icon>
        <span>导出</span>
      </button>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <div class="loading-animation">
        <div class="loading-spinner"></div>
        <p class="loading-text">{{ loadingText }}</p>
      </div>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="error-container">
      <p class="error-text">{{ error }}</p>
      <button class="btn-retry" @click="loadSchemes">重试</button>
    </div>

    <!-- 正常内容 -->
    <template v-else>
      <!-- 概览卡片 -->
      <div class="overview-card">
        <div class="overview-card__left">
          <div class="overview-card__label">预计录取概率</div>
          <div class="overview-card__score-row">
            <span class="overview-card__score-val">{{ overview.scoreUtilization }}</span>
            <span class="overview-card__score-unit">%</span>
          </div>
          <div class="overview-card__bar">
            <div
              class="overview-card__bar-fill"
              :style="{ width: overview.scoreUtilization + '%' }"
            ></div>
          </div>
        </div>
        <div class="overview-card__divider"></div>
        <div class="overview-card__right">
          <div class="overview-card__count-row">
            <span class="overview-card__count-num">{{ overview.totalCount }}</span>
            <span class="overview-card__count-label">总志愿数</span>
          </div>
        </div>
      </div>

      <!-- 冲稳保分布 -->
      <div class="section">
        <div class="section__title">冲稳保分布</div>
        <div class="dist-bar">
          <div
            class="dist-bar__seg dist-bar__seg--chong"
            :style="{ width: chongPercent + '%' }"
          ></div>
          <div
            class="dist-bar__seg dist-bar__seg--wen"
            :style="{ width: wenPercent + '%' }"
          ></div>
          <div
            class="dist-bar__seg dist-bar__seg--bao"
            :style="{ width: baoPercent + '%' }"
          ></div>
        </div>
        <div class="dist-legend">
          <span class="dist-legend__item">
            <span class="dist-legend__dot dist-legend__dot--chong"></span>
            冲 {{ overview.chongCount }}条
          </span>
          <span class="dist-legend__item">
            <span class="dist-legend__dot dist-legend__dot--wen"></span>
            稳 {{ overview.wenCount }}条
          </span>
          <span class="dist-legend__item">
            <span class="dist-legend__dot dist-legend__dot--bao"></span>
            保 {{ overview.baoCount }}条
          </span>
        </div>
      </div>

      <!-- 分档Tab -->
      <div class="tier-tabs">
        <button
          v-for="tab in tierTabs"
          :key="tab.key"
          class="tier-tab"
          :class="{ 'tier-tab--active': activeTier === tab.key, [`tier-tab--${tab.key}`]: true }"
          @click="activeTier = tab.key"
        >
          {{ tab.label }} {{ tab.count }}
        </button>
      </div>

      <!-- 方案卡片列表 -->
      <div class="scheme-list">
        <SchemeCard
          v-for="scheme in filteredSchemes"
          :key="scheme.id"
          :scheme="scheme"
        />
      </div>

      <!-- 操作区 -->
      <div class="action-area">
        <button class="btn-primary" v-ripple @click="goValidate">校验方案</button>
        <button class="btn-secondary">手动调整</button>
      </div>
    </template>

    <BottomNav activeTab="scheme" @change="onNavChange" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Download } from '@element-plus/icons-vue'
import StatusBar from '@/components/StatusBar.vue'
import BottomNav from '@/components/BottomNav.vue'
import SchemeCard from '@/components/SchemeCard.vue'
import type { SchemeOverview, SchemeItem, SchemeTier } from '@/types'
import { getSchemes } from '@/api'

const router = useRouter()
const activeTier = ref<SchemeTier>('chong')
const loading = ref(true)
const error = ref('')
const loadingText = ref('正在加载志愿方案...')

// 响应式数据
const overview = ref<SchemeOverview>({
  scoreUtilization: 0,
  totalCount: 0,
  chongCount: 0,
  wenCount: 0,
  baoCount: 0
})
const allSchemes = ref<SchemeItem[]>([])

// 计算属性
const chongPercent = computed(() =>
  overview.value.totalCount > 0 ? Math.round((overview.value.chongCount / overview.value.totalCount) * 100) : 0
)
const wenPercent = computed(() =>
  overview.value.totalCount > 0 ? Math.round((overview.value.wenCount / overview.value.totalCount) * 100) : 0
)
const baoPercent = computed(() =>
  overview.value.totalCount > 0 ? Math.round((overview.value.baoCount / overview.value.totalCount) * 100) : 0
)

const tierTabs = computed(() => [
  { key: 'chong' as SchemeTier, label: '冲刺', count: overview.value.chongCount },
  { key: 'wen' as SchemeTier, label: '稳妥', count: overview.value.wenCount },
  { key: 'bao' as SchemeTier, label: '保底', count: overview.value.baoCount },
])

const filteredSchemes = computed(() =>
  allSchemes.value.filter((s) => s.tier === activeTier.value)
)

// 加载数据
async function loadSchemes() {
  loading.value = true
  error.value = ''
  loadingText.value = '正在加载志愿方案...'

  try {
    // 首先检查是否有AI生成的数据
    const useAIData = sessionStorage.getItem('use_ai_data')
    const aiSchemesStr = sessionStorage.getItem('ai_schemes')
    
    if (useAIData === 'true' && aiSchemesStr) {
      // 使用AI生成的数据
      loadingText.value = '正在解析AI生成的方案...'
      
      try {
        const aiData = JSON.parse(aiSchemesStr)
        
        // 转换AI数据格式为前端格式
        transformAIDataToFrontend(aiData)
        
        // 清除sessionStorage，避免下次进入时重复使用
        sessionStorage.removeItem('use_ai_data')
        sessionStorage.removeItem('ai_schemes')
        
        loadingText.value = '加载完成！'
      } catch (parseError) {
        console.error('解析AI数据失败:', parseError)
        // 解析失败，回退到测试数据
        await loadTestData()
      }
    } else {
      // 使用测试数据
      await loadTestData()
    }
  } catch (err: any) {
    error.value = '加载方案失败，请稍后重试'
    console.error('Failed to load schemes:', err)
  } finally {
    loading.value = false
  }
}

// 加载测试数据
async function loadTestData() {
  loadingText.value = '正在加载测试数据...'
  const data = await getSchemes()
  overview.value = data.overview
  allSchemes.value = data.schemes
}

// 将AI生成的数据转换为前端格式
function transformAIDataToFrontend(aiData: any) {
  const chongCount = aiData.summary?.chong_count || 0
  const wenCount = aiData.summary?.wen_count || 0
  const baoCount = aiData.summary?.bao_count || 0

  // 计算 scoreUtilization：取所有院校 admission probability 的均值
  let scoreUtilization = 72
  if (aiData.recommend) {
    const allProbs: number[] = []
    for (const tier of ['chong', 'wen', 'bao']) {
      const list = aiData.recommend[tier]
      if (Array.isArray(list)) {
        for (const s of list) {
          if (typeof s.probability === 'number') allProbs.push(s.probability)
        }
      }
    }
    if (allProbs.length > 0) {
      scoreUtilization = Math.round(allProbs.reduce((a, b) => a + b, 0) / allProbs.length)
    }
  }

  overview.value = {
    scoreUtilization,
    totalCount: chongCount + wenCount + baoCount,
    chongCount,
    wenCount,
    baoCount,
  }

  // 将 recommend.chong/wen/bao 打平为 SchemeItem 列表
  if (aiData.recommend) {
    const schools: any[] = []
    let idx = 0
    for (const tier of ['chong', 'wen', 'bao'] as const) {
      const list = aiData.recommend[tier]
      if (!Array.isArray(list)) continue
      for (const school of list) {
        const prob = school.probability || 50
        const reasons: any[] = []
        if (school.avg_min_score) {
          reasons.push({
            text: `近年均分 ${school.avg_min_score} 分`,
            type: prob > 70 ? 'success' : prob > 40 ? 'warning' : 'danger',
          })
        }
        if (school.avg_min_rank) {
          reasons.push({
            text: `均位次 ${school.avg_min_rank.toLocaleString()}`,
            type: 'info',
          })
        }
        schools.push({
          id: `${tier}_${idx++}`,
          schoolName: school.name || '未知院校',
          majorName: `${school.type || ''} · ${school.location || ''}`,
          probability: prob,
          tier: school.tier || tier,
          reasons,
        })
      }
    }
    allSchemes.value = schools
  }
}

// 页面加载时获取数据
onMounted(() => {
  loadSchemes()
})

function goValidate() {
  router.push('/validation')
}

function onNavChange(key: string) {
  if (key === 'home') router.push('/score-entry')
  else if (key === 'validation') router.push('/validation')
  else if (key === 'mine') router.push('/mine')
}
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
.page__title {
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--color-text-primary);
}
.btn-export {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 34px;
  padding: 0 14px;
  border-radius: 17px;
  border: none;
  background: var(--color-fill);
  color: var(--color-text-secondary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

/* 加载动画 */
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80px 40px;
  margin: 20px;
}
.loading-animation {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}
.loading-spinner {
  width: 48px;
  height: 48px;
  border: 4px solid var(--color-border-light);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.loading-text {
  font-size: var(--font-size-base);
  color: var(--color-text-secondary);
  animation: pulse 1.5s ease-in-out infinite;
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* 错误状态 */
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

/* 概览卡片 */
.overview-card {
  display: flex;
  margin: 8px 16px;
  background: var(--color-white);
  border-radius: var(--radius-3xl);
  padding: 20px;
  box-shadow: var(--shadow-lg);
}
.overview-card__left {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.overview-card__label {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--color-text-secondary);
}
.overview-card__score-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
}
.overview-card__score-val {
  font-size: var(--font-size-4xl);
  font-weight: 800;
  color: var(--color-success);
}
.overview-card__score-unit {
  font-size: var(--font-size-base);
  color: var(--color-text-secondary);
}
.overview-card__bar {
  height: 4px;
  background: var(--color-fill);
  border-radius: 2px;
  overflow: hidden;
}
.overview-card__bar-fill {
  height: 100%;
  background: var(--color-success);
  border-radius: 2px;
  transition: width 0.5s ease;
}
.overview-card__divider {
  width: 1px;
  background: var(--color-border-light);
  margin: 0 16px;
}
.overview-card__right {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-left: 20px;
}
.overview-card__count-row {
  display: flex;
  flex-direction: column;
}
.overview-card__count-num {
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--color-text-primary);
}
.overview-card__count-label {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

/* 通用区块 */
.section {
  margin: 8px 16px;
}
.section__title {
  font-size: var(--font-size-md);
  font-weight: 600;
  margin-bottom: 10px;
}

/* 分布条 */
.dist-bar {
  display: flex;
  height: 8px;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}
.dist-bar__seg--chong { background: var(--color-danger); }
.dist-bar__seg--wen { background: var(--color-warning); }
.dist-bar__seg--bao { background: var(--color-success); }
.dist-legend {
  display: flex;
  gap: 14px;
}
.dist-legend__item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 500;
  color: var(--color-text-secondary);
}
.dist-legend__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
.dist-legend__dot--chong { background: var(--color-danger); }
.dist-legend__dot--wen { background: var(--color-warning); }
.dist-legend__dot--bao { background: var(--color-success); }

/* 分档Tab */
.tier-tabs {
  display: flex;
  gap: 8px;
  padding: 8px 16px;
}
.tier-tab {
  flex: 1;
  height: 38px;
  border-radius: 19px;
  border: none;
  background: var(--color-fill);
  color: var(--color-text-secondary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.tier-tab--chong.tier-tab--active {
  background: var(--color-danger-light);
  color: var(--color-danger);
  border: 1.5px solid var(--color-danger);
}
.tier-tab--wen.tier-tab--active {
  background: var(--color-warning-light);
  color: var(--color-warning);
  border: 1.5px solid var(--color-warning);
}
.tier-tab--bao.tier-tab--active {
  background: var(--color-success-light);
  color: var(--color-success);
  border: 1.5px solid var(--color-success);
}

/* 方案列表 */
.scheme-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 16px;
  overflow-y: auto;
}

/* 操作区 */
.action-area {
  display: flex;
  gap: 10px;
  padding: 16px;
}
.btn-primary {
  flex: 1;
  height: 46px;
  border-radius: 23px;
  border: none;
  background: var(--color-primary);
  color: var(--color-white);
  font-size: var(--font-size-base);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-primary:active { opacity: 0.9; }
.btn-secondary {
  flex: 1;
  height: 46px;
  border-radius: 23px;
  border: 1.5px solid var(--color-primary);
  background: var(--color-white);
  color: var(--color-primary);
  font-size: var(--font-size-base);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-secondary:active { background: var(--color-primary-light); }
</style>
