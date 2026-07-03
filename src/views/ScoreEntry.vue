<template>
  <div class="page">
    <StatusBar time="9:41" />
    <div class="page__header">
      <span class="page__title">智愿</span>
      <span class="page__subtitle">最懂你未来的志愿填报助手</span>
    </div>
    <StepIndicator text="第 1 步 / 4 步" variant="primary" class="page__step" />

    <!-- 表单卡片 -->
    <div class="form-card">
      <div class="form-row form-row--clickable" @click="showProvincePicker = true">
        <div class="form-row__left">
          <div class="form-row__icon form-row__icon--primary">
            <el-icon :size="16"><Location /></el-icon>
          </div>
          <span class="form-row__label">所在省份</span>
        </div>
        <div class="form-row__value">
          <span class="form-row__value-text">{{ form.province }}</span>
          <span class="form-row__arrow">›</span>
        </div>
      </div>

      <div class="form-divider"></div>

      <!-- 年份选择 -->
      <div class="form-row form-row--clickable" @click="showYearPicker = true">
        <div class="form-row__left">
          <div class="form-row__icon form-row__icon--primary">
            <el-icon :size="16"><Calendar /></el-icon>
          </div>
          <span class="form-row__label">高考年份</span>
        </div>
        <div class="form-row__value">
          <span class="form-row__value-text">{{ form.year }}年</span>
          <span class="form-row__arrow">›</span>
        </div>
      </div>

      <div class="form-divider"></div>

      <!-- 选科类型 -->
      <div class="form-row">
        <div class="form-row__left">
          <div class="form-row__icon form-row__icon--primary">
            <el-icon :size="16"><Reading /></el-icon>
          </div>
          <span class="form-row__label">选科类型</span>
        </div>
        <div class="form-row__pills">
          <button
            v-for="t in subjectTypes"
            :key="t.value"
            class="pill"
            :class="{ 'pill--active': form.subjectType === t.value }"
            @click="form.subjectType = t.value"
          >{{ t.label }}</button>
        </div>
      </div>

      <div v-if="form.subjectType === '3+1+2'" class="form-divider"></div>

      <!-- 首选科目 (3+1+2 模式才显示) -->
      <div v-if="form.subjectType === '3+1+2'" class="form-row">
        <div class="form-row__left">
          <div class="form-row__icon form-row__icon--primary">
            <el-icon :size="16"><Star /></el-icon>
          </div>
          <span class="form-row__label">首选科目</span>
        </div>
        <div class="form-row__pills">
          <button
            v-for="s in primarySubjects"
            :key="s"
            class="pill"
            :class="{ 'pill--active': form.primarySubject === s }"
            @click="form.primarySubject = s"
          >{{ s }}</button>
        </div>
      </div>

      <div class="form-divider"></div>

      <!-- 成绩输入 -->
      <div class="form-row">
        <div class="form-row__left">
          <div class="form-row__icon form-row__icon--primary">
            <el-icon :size="16"><Star /></el-icon>
          </div>
          <span class="form-row__label">高考成绩</span>
        </div>
        <div class="form-row__score-wrap" :class="{ 'form-row__score-wrap--focus': scoreFocus }">
          <input
            ref="scoreRef"
            class="form-row__score-input"
            type="number"
            inputmode="numeric"
            :value="form.score"
            @input="onScoreInput"
            @focus="scoreFocus = true"
            @blur="scoreFocus = false"
            placeholder="0"
          />
          <span class="form-row__score-unit">分</span>
        </div>
      </div>
    </div>

    <!-- 分数范围提示 -->
    <div class="form-hint">输入范围：100-750分</div>

    <!-- 操作区 -->
    <div class="action-area">
      <button class="btn-primary" v-ripple @click="goRankResult">
        {{ generating ? '处理中...' : '立即定位我的排名' }}
      </button>
      <button
        class="btn-ai"
        :class="{ 'btn-ai--loading': generating }"
        v-ripple
        :disabled="generating"
        @click="generateSchemes"
      >
        <el-icon :size="16" class="btn-ai__icon"><Loading /></el-icon>
        <span v-if="!generating">AI 智能生成志愿方案</span>
        <span v-else class="btn-ai__loading">正在分析数据...</span>
      </button>
    </div>

    <!-- 省份选择器弹窗 -->
    <el-dialog v-model="showProvincePicker" title="选择省份" width="85%" top="20vh">
      <div class="province-grid">
        <button
          v-for="p in provinces"
          :key="p"
          class="province-item"
          :class="{ 'province-item--active': form.province === p }"
          @click="selectProvince(p)"
        >{{ p }}</button>
      </div>
    </el-dialog>

    <!-- 年份选择器弹窗 -->
    <el-dialog v-model="showYearPicker" title="选择高考年份" width="75%" top="25vh">
      <div class="year-grid">
        <button
          v-for="y in yearOptions"
          :key="y"
          class="year-item"
          :class="{ 'year-item--active': form.year === y }"
          @click="selectYear(y)"
        >{{ y }}年</button>
      </div>
    </el-dialog>

    <BottomNav activeTab="home" @change="onNavChange" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Location, Reading, Star, Loading, Calendar } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import StatusBar from '@/components/StatusBar.vue'
import StepIndicator from '@/components/StepIndicator.vue'
import BottomNav from '@/components/BottomNav.vue'
import type { SubjectType, PrimarySubject, ScoreForm } from '@/types'
import { provinces, subjectTypes as _subjectTypes } from '@/data'
import { generateScheme } from '@/api/index'

const PROFILE_KEY = 'zhiyuan_user_profile'

const CURRENT_YEAR = new Date().getFullYear()
const yearOptions = Array.from({ length: 4 }, (_, i) => CURRENT_YEAR - i)

const router = useRouter()
const scoreRef = ref<HTMLInputElement>()
const showProvincePicker = ref(false)
const showYearPicker = ref(false)
const scoreFocus = ref(false)
const generating = ref(false)

const subjectTypes = _subjectTypes as { label: string; value: SubjectType }[]
const primarySubjects: PrimarySubject[] = ['物理', '历史']

/* ---- 本地档按持久化 ---- */
function loadProfile(): Partial<ScoreForm> {
  try {
    const saved = localStorage.getItem(PROFILE_KEY)
    return saved ? JSON.parse(saved) : {}
  } catch {
    return {}
  }
}

function saveProfile() {
  localStorage.setItem(PROFILE_KEY, JSON.stringify({
    province: form.province,
    subjectType: form.subjectType,
    primarySubject: form.primarySubject,
    score: form.score,
    year: form.year,
  }))
}

const saved = loadProfile()

const form = reactive<ScoreForm>({
  province: saved.province || '广东省',
  subjectType: (saved.subjectType as SubjectType) || '3+1+2',
  primarySubject: (saved.primarySubject as PrimarySubject) || '物理',
  score: saved.score || 668,
  year: saved.year || CURRENT_YEAR,
})

/* ---- 省份 / 年份选择 ---- */
function selectProvince(p: string) {
  form.province = p
  showProvincePicker.value = false
}

function selectYear(y: number) {
  form.year = y
  showYearPicker.value = false
}

/* ---- 分数输入 ---- */
function onScoreInput(e: Event) {
  const target = e.target as HTMLInputElement
  const val = parseInt(target.value)
  if (isNaN(val)) { form.score = 0; return }
  form.score = Math.min(750, Math.max(0, val))
}

/* ---- 导航 ---- */
function goRankResult() {
  if (!form.score || form.score < 100) {
    ElMessage.warning('请输入有效的高考成绩（100-750分）')
    return
  }
  saveProfile()
  router.push({
    name: 'RankResult',
    query: {
      score: form.score.toString(),
      province: form.province,
      subject: form.primarySubject,
      year: form.year.toString(),
    },
  })
}

async function generateSchemes() {
  if (!form.score || form.score < 100) {
    ElMessage.warning('请输入有效的高考成绩（100-750分）')
    return
  }
  generating.value = true
  try {
    const result = await generateScheme({
      province: form.province,
      year: form.year,
      subject_category: form.primarySubject,
      score: form.score,
    })
    if (result && result.recommend) {
      ElMessage.success('志愿方案已生成！')
      sessionStorage.setItem('ai_schemes', JSON.stringify(result))
      sessionStorage.setItem('use_ai_data', 'true')
      router.push('/scheme')
    } else {
      ElMessage.error('生成失败：返回数据格式异常')
    }
  } catch (error: any) {
    console.error('AI 生成方案失败:', error)
    ElMessage.error(error.message || '生成失败，请稍后重试')
  } finally {
    generating.value = false
  }
}

function onNavChange(key: string) {
  if (key === 'scheme') router.push('/scheme')
  else if (key === 'validation') router.push('/validation')
  else if (key === 'mine') router.push('/mine')
}

/* ---- 生命周期 ---- */
onMounted(() => {
  // 自动聚焦分数输入框
  setTimeout(() => scoreRef.value?.focus(), 500)
})
</script>

<style scoped>
/* ===== 页面布局 ===== */
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 100px;
}
.page__header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 20px 8px;
  gap: 4px;
}
.page__title {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  color: var(--color-text-primary);
}
.page__subtitle {
  font-size: var(--font-size-sm);
  color: var(--color-text-tertiary);
}
.page__step {
  padding: 0 20px 8px;
}

/* ===== 表单卡片 ===== */
.form-card {
  margin: 12px 16px;
  background: var(--color-white);
  border-radius: var(--radius-xl);
  padding: 4px 16px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border-light);
}

/* ===== 表单行 ===== */
.form-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 0;
  min-height: 56px;
}
.form-row--clickable {
  cursor: pointer;
  transition: background 0.2s;
}
.form-row--clickable:active {
  background: var(--color-fill);
  margin: 0 -16px;
  padding-left: 16px;
  padding-right: 16px;
  border-radius: var(--radius-md);
}

.form-row__left {
  display: flex;
  align-items: center;
  gap: 10px;
}
.form-row__icon {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}
.form-row__icon--primary {
  background: var(--color-primary-light);
  color: var(--color-primary);
}
.form-row__label {
  font-size: var(--font-size-base);
  font-weight: 500;
  color: var(--color-text-primary);
}

.form-row__value {
  display: flex;
  align-items: center;
  gap: 4px;
}
.form-row__value-text {
  font-size: var(--font-size-base);
  color: var(--color-text-secondary);
}
.form-row__arrow {
  font-size: 18px;
  color: var(--color-text-tertiary);
  transform: translateY(-1px);
}

/* 分割线 */
.form-divider {
  height: 1px;
  background: var(--color-border-light);
  margin: 0;
}

/* 表单提示文字 */
.form-hint {
  padding: 6px 16px 4px;
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  text-align: right;
}

/* Pill 标签 */
.form-row__pills {
  display: flex;
  gap: 8px;
}
.pill {
  padding: 6px 16px;
  border-radius: var(--radius-full);
  border: 1.5px solid var(--color-border);
  background: var(--color-white);
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--color-text-secondary);
  cursor: pointer;
  transition: all 0.18s;
  font-family: var(--font-family-primary);
}
.pill--active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-white);
}
.pill--active:active {
  animation: pill-pop 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* 分数输入 */
.form-row__score-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.form-row__score-wrap--focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(1, 77, 178, 0.08);
}
.form-row__score-input {
  width: 72px;
  border: none;
  outline: none;
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--color-text-primary);
  text-align: right;
  background: transparent;
  font-family: var(--font-family-primary);
}
.form-row__score-input::-webkit-outer-spin-button,
.form-row__score-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.form-row__score-unit {
  font-size: var(--font-size-base);
  font-weight: 600;
  color: var(--color-text-tertiary);
}

/* ===== 操作区 ===== */
.action-area {
  margin: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.btn-primary {
  width: 100%;
  height: 52px;
  border-radius: var(--radius-lg);
  border: none;
  background: var(--color-primary);
  color: var(--color-white);
  font-size: var(--font-size-lg);
  font-weight: 600;
  cursor: pointer;
  font-family: var(--font-family-primary);
  transition: all 0.15s;
  box-shadow: 0 4px 14px rgba(1, 77, 178, 0.25);
}
.btn-ai {
  width: 100%;
  height: 52px;
  border-radius: var(--radius-lg);
  border: 2px dashed var(--color-primary);
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-size: var(--font-size-md);
  font-weight: 600;
  cursor: pointer;
  font-family: var(--font-family-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s;
}
/* 图标静态展示，仅在加载时旋转 */
.btn-ai--loading .btn-ai__icon { animation: spin-icon 1.8s linear infinite; }
@keyframes spin-icon {
  to { transform: rotate(360deg); }
}
.btn-ai:hover:not(:disabled) {
  background: #E8EDFF;
  border-style: solid;
}
.btn-ai:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.btn-ai__loading { opacity: 0.75; }

/* ===== 省份弹窗 ===== */
.province-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  max-height: 50vh;
  overflow-y: auto;
  padding: 8px 0;
}
.province-item {
  height: 46px;
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--color-border);
  background: var(--color-white);
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
  cursor: pointer;
  transition: all 0.18s;
  font-family: var(--font-family-primary);
}
.province-item:active { transform: scale(0.96); }
.province-item--active {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
  color: var(--color-primary);
  font-weight: 600;
}

/* ===== 年份弹窗 ===== */
.year-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding: 8px 0;
}
.year-item {
  height: 52px;
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--color-border);
  background: var(--color-white);
  font-size: var(--font-size-lg);
  color: var(--color-text-primary);
  cursor: pointer;
  transition: all 0.18s;
  font-family: var(--font-family-primary);
}
.year-item:active { transform: scale(0.96); }
.year-item--active {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
  color: var(--color-primary);
  font-weight: 600;
}

/* ===== 无障碍 ===== */
@media (prefers-reduced-motion: reduce) {
  .btn-ai__icon { animation: none; }
  .pill--active:active { animation: none; }
}
</style>
