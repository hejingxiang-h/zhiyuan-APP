<template>
  <div class="page">
    <StatusBar time="9:42" />
    <div class="page__header">
      <div class="page__back" @click="$router.back()">
        <span class="page__back-arrow">‹</span>
        <span class="page__back-text">返回</span>
      </div>
      <span class="page__title">偏好设置</span>
      <span class="page__skip" @click="$router.push('/scheme')">跳过</span>
    </div>

    <!-- 进度条 -->
    <div class="progress-bar">
      <div
        v-for="i in totalSteps"
        :key="i"
        class="progress-bar__segment"
        :class="{ 'progress-bar__segment--done': i <= currentStep }"
      ></div>
    </div>

    <StepIndicator
      :text="`第 ${currentStep} 步 / ${totalSteps} 步 · ${stepTitle}`"
      variant="warning"
      class="page__step"
    />

    <!-- 问题 -->
    <div class="question">
      <h2 class="question__title">你想学什么专业？</h2>
      <p class="question__hint">可多选，最多10个</p>
    </div>

    <!-- 分类标签 -->
    <div class="category-tabs">
      <button
        v-for="cat in categories"
        :key="cat.id"
        class="cat-btn"
        :class="{ 'cat-btn--active': activeCategory === cat.id }"
        @click="activeCategory = cat.id"
      >
        {{ cat.name }}
      </button>
    </div>

    <!-- 专业列表 -->
    <div class="major-list">
      <div
        v-for="major in filteredMajors"
        :key="major.id"
        class="major-item"
        :class="{ 'major-item--selected': major.selected }"
        @click="toggleMajor(major.id)"
      >
        <div class="major-item__left">
          <div
            class="major-item__icon"
            :class="{ 'major-item__icon--active': major.selected }"
          >
            <el-icon :size="14"><School /></el-icon>
          </div>
          <span class="major-item__name">{{ major.name }}</span>
        </div>
        <div v-if="major.selected" class="major-item__check">
          <el-icon :size="12"><Check /></el-icon>
        </div>
      </div>
    </div>

    <!-- 即时反馈 -->
    <div class="feedback" v-if="selectedCount > 0">
      <div class="feedback__dot"></div>
      <span class="feedback__text">
        已选 {{ selectedCount }} 个专业，计算机类将优先推荐
      </span>
    </div>

    <!-- 导航按钮 -->
    <div class="nav-row">
      <button class="btn-prev" @click="prevStep">上一步</button>
      <button class="btn-next" v-ripple @click="nextStep">下一步</button>
    </div>

    <BottomNav activeTab="scheme" @change="onNavChange" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { School, Check } from '@element-plus/icons-vue'
import StatusBar from '@/components/StatusBar.vue'
import StepIndicator from '@/components/StepIndicator.vue'
import BottomNav from '@/components/BottomNav.vue'
import type { Major, MajorCategory } from '@/types'
import { majorsData } from '@/data'

const router = useRouter()
const totalSteps = 5
const currentStep = ref(3)
const activeCategory = ref('engineering')
const stepTitle = computed(() => '专业偏好')

const categories: MajorCategory[] = majorsData.categories

const majors = reactive<Major[]>(
  majorsData.majors.map((m) => ({ ...m, selected: false }))
)
// 预选计算机和软件工程
majors[0].selected = true
majors[1].selected = true

const filteredMajors = computed(() =>
  majors.filter((m) => m.categoryId === activeCategory.value)
)

const selectedCount = computed(() => majors.filter((m) => m.selected).length)

function toggleMajor(id: string) {
  const major = majors.find((m) => m.id === id)
  if (!major) return
  if (!major.selected && selectedCount.value >= 10) return
  major.selected = !major.selected
}

function prevStep() {
  if (currentStep.value > 1) currentStep.value--
  else router.back()
}

function nextStep() {
  if (currentStep.value < totalSteps) currentStep.value++
  else router.push('/scheme')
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
.page__back {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
.page__back-arrow { font-size: 24px; color: var(--color-text-primary); line-height: 1; }
.page__back-text { font-size: var(--font-size-md); font-weight: 500; color: var(--color-text-primary); }
.page__title { font-size: var(--font-size-lg); font-weight: 600; color: var(--color-text-primary); }
.page__skip {
  font-size: var(--font-size-base);
  font-weight: 500;
  color: var(--color-text-tertiary);
  cursor: pointer;
}
.page__step {
  padding: 8px 24px;
}

/* 进度条 */
.progress-bar {
  display: flex;
  gap: 4px;
  padding: 4px 16px 0;
}
.progress-bar__segment {
  flex: 1;
  height: 4px;
  background: var(--color-border);
  border-radius: 2px;
  transition: background 0.3s;
}
.progress-bar__segment--done {
  background: var(--color-primary);
}

/* 问题 */
.question {
  padding: 16px 24px 8px;
}
.question__title {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  color: var(--color-text-primary);
}
.question__hint {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-top: 4px;
}

/* 分类标签 */
.category-tabs {
  display: flex;
  gap: 8px;
  padding: 0 24px 8px;
  overflow-x: auto;
}
.cat-btn {
  height: 32px;
  padding: 0 14px;
  border-radius: 16px;
  border: none;
  background: var(--color-fill);
  color: var(--color-text-secondary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;
}
.cat-btn--active {
  background: var(--color-primary);
  color: var(--color-white);
}

/* 专业列表 */
.major-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 8px 24px 0;
  overflow-y: auto;
}
.major-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 52px;
  background: var(--color-bg);
  border-radius: var(--radius-xl);
  padding: 0 16px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s;
}
.major-item--selected {
  background: var(--color-white);
  border-color: var(--color-primary);
}
.major-item__left {
  display: flex;
  align-items: center;
  gap: 10px;
}
.major-item__icon {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-md);
  background: var(--color-fill);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-tertiary);
  transition: all 0.2s;
}
.major-item__icon--active {
  background: var(--color-primary);
  color: var(--color-white);
}
.major-item__name {
  font-size: var(--font-size-base);
  font-weight: 500;
  color: var(--color-text-primary);
}
.major-item__check {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--color-primary);
  color: var(--color-white);
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 反馈 */
.feedback {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
}
.feedback__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-primary);
}
.feedback__text {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--color-primary);
}

/* 导航按钮 */
.nav-row {
  display: flex;
  gap: 12px;
  padding: 16px 24px;
}
.btn-prev {
  height: 48px;
  padding: 0 24px;
  border-radius: 24px;
  border: 1px solid var(--color-border);
  background: var(--color-white);
  color: var(--color-text-secondary);
  font-size: var(--font-size-md);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-prev:active { background: var(--color-fill); }
.btn-next {
  flex: 1;
  height: 48px;
  border-radius: 24px;
  border: none;
  background: var(--color-primary);
  color: var(--color-white);
  font-size: var(--font-size-md);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-next:active { opacity: 0.9; }
</style>
