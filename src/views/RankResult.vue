<template>
  <div class="page">
    <StatusBar time="9:41" />
    <div class="page__header">
      <div class="page__back" @click="$router.back()">
        <span class="page__back-arrow">‹</span>
        <span class="page__back-text">返回</span>
      </div>
      <span class="page__title">排名定位</span>
      <div class="page__spacer"></div>
    </div>
    <StepIndicator text="第 2 步 / 4 步" variant="success" class="page__step" />

    <!-- 加载中 -->
    <div v-if="loading" class="loading-wrap">
      <el-icon class="is-loading" :size="32"><Loading /></el-icon>
      <span>正在查询排名...</span>
    </div>

    <!-- 查询结果 -->
    <template v-else-if="result">
    <!-- 成绩概览卡片 -->
    <div class="result-card">
      <div class="result-card__score">{{ result.score }} 分</div>
      <div class="result-card__meta">{{ result.province }} · {{ result.subjectCategory }} · {{ queryYear }}年</div>
      <div class="result-card__stats">
        <div class="stat-box stat-box--primary">
          <div class="stat-box__number">{{ formatNumber(result.provinceRank) }}</div>
          <div class="stat-box__label">全省位次</div>
        </div>
        <div class="stat-box stat-box--success">
          <div class="stat-box__number">{{ formatNumber(result.sameScoreCount) }}</div>
          <div class="stat-box__label">同分人数</div>
        </div>
      </div>
    </div>

    <!-- 可触达范围 -->
    <div class="section">
      <div class="section__title">可触达院校范围</div>
      <div class="range-bar">
        <div class="range-bar__track">
          <div class="range-bar__fill"></div>
        </div>
        <div class="range-bar__labels">
          <span>{{ result.reachableRange.min }}</span>
          <span>{{ result.reachableRange.mid }}</span>
          <span>{{ result.reachableRange.max }}</span>
        </div>
      </div>
    </div>

    <!-- 院校预览 -->
    <div class="section">
      <div class="section__title">推荐院校预览</div>
      <div class="school-grid">
        <div
          v-for="school in result.sampleSchools"
          :key="school.name + school.tier"
          class="school-card"
          :class="`school-card--${school.tier}`"
        >
          <div class="school-card__name">{{ school.name }}</div>
          <div class="school-card__prob" :class="`text-${probColor(school)}`">
            {{ tierLabel(school) }} {{ school.probability }}%
          </div>
        </div>
      </div>
    </div>
    </template>

    <!-- 查询失败 -->
    <div v-else class="empty-wrap">
      <span>排名查询失败，请返回重试</span>
    </div>

    <!-- CTA -->
    <div class="cta-area">
      <button class="btn-primary" v-ripple @click="goPreferences">
        设置偏好，生成专属方案
      </button>
      <button class="btn-secondary" @click="$router.back()">
        重新输入成绩
      </button>
    </div>

    <BottomNav activeTab="home" @change="onNavChange" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Loading } from '@element-plus/icons-vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import StatusBar from '@/components/StatusBar.vue'
import StepIndicator from '@/components/StepIndicator.vue'
import BottomNav from '@/components/BottomNav.vue'
import type { RankResult, SchoolPreview } from '@/types'
import request from '@/utils/request'
import { sampleSchools as _sampleSchools } from '@/testData'

const router = useRouter()
const route = useRoute()

const score = computed(() => Number(route.query.score) || 668)
const province = computed(() => String(route.query.province || '广东省'))
const subject = computed(() => String(route.query.subject || '物理'))
const queryYear = computed(() => Number(route.query.year) || new Date().getFullYear())

const loading = ref(true)
const result = ref<RankResult | null>(null)
const sampleSchools = _sampleSchools as SchoolPreview[]

onMounted(async () => {
  loading.value = true
  try {
    const response = await request.post('/api/v1/rank/query', {
      score: score.value,
      province: province.value,
      subject_category: subject.value,
      year: queryYear.value,
    })
    if (response.data?.code === 0 && response.data?.data) {
      const data = response.data.data
      // 兼容后端 snake_case → 前端 camelCase 映射
      const provinceRank = data.province_rank ?? data.provinceRank
      const sameScoreCount = data.same_score_count ?? data.sameScoreCount
      // 校验必要字段存在，缺失则走降级
      if (typeof provinceRank === 'number' && typeof sameScoreCount === 'number') {
        // 后端返回真实排名数据 → 合并 UI 展示字段
        result.value = {
          score: score.value,
          province: province.value,
          subjectCategory: subject.value,
          provinceRank,
          sameScoreCount,
          reachableRange: data.reachable_range || data.reachableRange || guessRange(provinceRank),
          sampleSchools: data.sample_schools || data.sampleSchools || (Array.isArray(sampleSchools) ? sampleSchools : []),
        }
      } else {
        ElMessage.warning('排名数据不完整，使用估算数据')
        result.value = buildFallbackResult()
      }
    } else {
      ElMessage.warning('排名查询失败，使用估算数据')
      result.value = buildFallbackResult()
    }
  } catch (err: any) {
    console.error('排名查询失败', err)
    ElMessage.warning('排名查询失败，使用估算数据')
    result.value = buildFallbackResult()
  } finally {
    loading.value = false
  }
})

function buildFallbackResult(): RankResult {
  // 降级：根据分数简单估算排名（仅作展示用）
  const baseRank = score.value >= 650 ? 1500 :
                   score.value >= 600 ? 8000 :
                   score.value >= 550 ? 25000 :
                   score.value >= 500 ? 55000 : 90000
  return {
    score: score.value || 0,
    province: province.value || '未知',
    subjectCategory: subject.value || '未知',
    provinceRank: baseRank,
    sameScoreCount: Math.round(baseRank * 0.15),
    reachableRange: guessRange(baseRank),
    sampleSchools: Array.isArray(sampleSchools) ? sampleSchools : [],
  }
}

/** 根据位次估算可触达院校档次 */
function guessRange(rank: number): { min: string; mid: string; max: string } {
  if (rank <= 3000)  return { min: '211院校', mid: '双一流', max: '985院校' }
  if (rank <= 10000) return { min: '一本院校', mid: '211院校', max: '双一流' }
  if (rank <= 30000) return { min: '公办本科', mid: '一本院校', max: '211院校' }
  return { min: '民办本科', mid: '公办本科', max: '一本院校' }
}

function formatNumber(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—'
  return n.toLocaleString('zh-CN')
}

function tierLabel(school: SchoolPreview): string {
  switch (school.tier) {
    case 'chong': return '冲'
    case 'wen': return '稳'
    case 'bao': return '保'
  }
}

function probColor(school: SchoolPreview): string {
  switch (school.tier) {
    case 'chong': return 'danger'
    case 'wen': return 'warning'
    case 'bao': return 'success'
  }
}

function goPreferences() {
  router.push('/preferences')
}

function onNavChange(key: string) {
  if (key === 'scheme') router.push('/scheme')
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
.page__back {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
.page__back-arrow {
  font-size: 24px;
  color: var(--color-text-primary);
  line-height: 1;
}
.page__back-text {
  font-size: var(--font-size-md);
  font-weight: 500;
  color: var(--color-text-primary);
}
.page__title {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--color-text-primary);
}
.page__spacer { width: 60px; }
.page__step {
  padding: 0 24px 8px;
}

/* 结果卡片 */
.result-card {
  margin: 8px 16px 0;
  background: var(--color-white);
  border-radius: var(--radius-3xl);
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  box-shadow: var(--shadow-lg);
}
.result-card__score {
  font-size: var(--font-size-5xl);
  font-weight: 800;
  color: var(--color-primary);
}
.result-card__meta {
  font-size: var(--font-size-base);
  color: var(--color-text-secondary);
  margin-top: -8px;
}
.result-card__stats {
  display: flex;
  gap: 12px;
  width: 100%;
}
.stat-box {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 16px;
  border-radius: var(--radius-xl);
}
.stat-box--primary { background: var(--color-primary-soft); }
.stat-box--success { background: var(--color-success-light); }
.stat-box__number {
  font-size: var(--font-size-3xl);
  font-weight: 700;
}
.stat-box--primary .stat-box__number { color: var(--color-primary); }
.stat-box--success .stat-box__number { color: var(--color-success); }
.stat-box__label {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--color-text-secondary);
}

/* 通用区块 */
.section {
  margin: 16px 16px 0;
}
.section__title {
  font-size: var(--font-size-md);
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: 12px;
}

/* 范围条 */
.range-bar__track {
  height: 8px;
  background: var(--color-fill);
  border-radius: 4px;
  position: relative;
  overflow: hidden;
  margin-bottom: 8px;
}
.range-bar__fill {
  width: 55%;
  height: 100%;
  background: var(--color-primary);
  border-radius: 4px;
}
.range-bar__labels {
  display: flex;
  justify-content: space-between;
  font-size: var(--font-size-sm);
  font-weight: 500;
}
.range-bar__labels span:nth-child(1) { color: var(--color-primary); }
.range-bar__labels span:nth-child(2) { color: var(--color-warning); }
.range-bar__labels span:nth-child(3) { color: var(--color-success); }

/* 院校网格 */
.school-grid {
  display: flex;
  gap: 8px;
}
.school-card {
  flex: 1;
  background: var(--color-bg);
  border-radius: var(--radius-lg);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.school-card__name {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-primary);
}
.school-card__prob {
  font-size: 11px;
  font-weight: 500;
}

/* 加载 + 空状态 */
.loading-wrap,
.empty-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 60px 24px;
  font-size: var(--font-size-md);
  color: var(--color-text-secondary);
}
.cta-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  gap: 12px;
}
.btn-primary {
  width: 100%;
  height: 54px;
  border-radius: 27px;
  border: none;
  background: var(--color-primary);
  color: var(--color-white);
  font-size: var(--font-size-lg);
  font-weight: 600;
  cursor: pointer;
  box-shadow: var(--shadow-btn);
  transition: all 0.2s;
}
.btn-primary:active { transform: scale(0.97); opacity: 0.9; }
.btn-secondary {
  width: 100%;
  height: 46px;
  border-radius: 23px;
  border: 1.5px solid var(--color-primary);
  background: var(--color-white);
  color: var(--color-primary);
  font-size: var(--font-size-md);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-secondary:active { background: var(--color-primary-light); }
</style>
