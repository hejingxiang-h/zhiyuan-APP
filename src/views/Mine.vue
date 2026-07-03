<template>
  <div class="page">
    <StatusBar time="9:45" />
    <div class="page__header">
      <h1 class="page__title">我的</h1>
    </div>

    <!-- 用户信息卡片 -->
    <div class="profile-card">
      <div class="profile-card__avatar">
        <el-icon :size="32"><UserFilled /></el-icon>
      </div>
      <div class="profile-card__info">
        <div class="profile-card__name">{{ profile.name }}</div>
        <div class="profile-card__meta">
          <span class="profile-card__tag">{{ profile.cohort }} · {{ profile.province }}</span>
          <span class="profile-card__dot">·</span>
          <span class="profile-card__tag">{{ profile.subjectCategory }}</span>
        </div>
      </div>
      <div class="profile-card__edit">
        <el-icon :size="16"><EditPen /></el-icon>
      </div>
    </div>

    <!-- 数据概览 -->
    <div class="stats-row">
      <div class="stat-item">
        <span class="stat-item__num">{{ profile.stats.savedSchemes }}</span>
        <span class="stat-item__label">已存方案</span>
      </div>
      <div class="stat-item">
        <span class="stat-item__num">{{ profile.stats.exportCount }}</span>
        <span class="stat-item__label">导出次数</span>
      </div>
      <div class="stat-item">
        <span class="stat-item__num">{{ profile.stats.maxUtilization }}<span class="stat-item__unit">分</span></span>
        <span class="stat-item__label">最高利用率</span>
      </div>
    </div>

    <!-- 我的方案 -->
    <div class="section">
      <div class="section__header">
        <span class="section__title">我的方案</span>
        <span class="section__more">查看全部 ›</span>
      </div>
      <div class="scheme-list">
        <div class="scheme-item" v-for="s in savedSchemes" :key="s.id">
          <div class="scheme-item__left">
            <div class="scheme-item__date">{{ s.date }}</div>
            <div class="scheme-item__desc">{{ s.desc }}</div>
          </div>
          <div class="scheme-item__right">
            <span class="scheme-item__count">{{ s.count }}志愿</span>
            <span class="scheme-item__score" :class="'scheme-item__score--' + s.rating">
              {{ s.scoreUtilization }}分
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 导出记录 -->
    <div class="section">
      <div class="section__header">
        <span class="section__title">导出记录</span>
      </div>
      <div class="export-list">
        <div class="export-item" v-for="e in exportRecords" :key="e.id">
          <div class="export-item__icon" :class="'export-item__icon--' + e.format">
            <el-icon :size="16"><Document /></el-icon>
          </div>
          <div class="export-item__info">
            <div class="export-item__name">{{ e.name }}</div>
            <div class="export-item__meta">{{ e.date }} · {{ e.size }}</div>
          </div>
          <div class="export-item__action">
            <el-icon :size="16"><Download /></el-icon>
          </div>
        </div>
      </div>
    </div>

    <!-- 功能入口 -->
    <div class="section">
      <div class="menu-list">
        <div class="menu-item" v-for="item in menuItems" :key="item.key" @click="onMenuClick(item.key)">
          <div class="menu-item__icon" :class="'menu-item__icon--' + (item.icon === 'chat' ? 'info' : 'neutral')">
            <el-icon :size="18">
              <ChatDotRound v-if="item.icon === 'chat'" />
              <Setting v-else-if="item.icon === 'setting'" />
              <InfoFilled v-else />
            </el-icon>
          </div>
          <span class="menu-item__label">{{ item.label }}</span>
          <span class="menu-item__extra">{{ item.extra }}</span>
          <div class="menu-item__arrow">
            <el-icon :size="14"><ArrowRight /></el-icon>
          </div>
        </div>
      </div>
    </div>

    <!-- 退出登录 -->
    <div class="logout-section">
      <button class="logout-btn" @click="onLogout">
        <el-icon :size="16"><SwitchButton /></el-icon>
        <span>退出登录</span>
      </button>
    </div>

    <BottomNav activeTab="mine" @change="onNavChange" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import {
  UserFilled,
  EditPen,
  Document,
  Download,
  ChatDotRound,
  ArrowRight,
  Setting,
  InfoFilled,
  SwitchButton,
} from '@element-plus/icons-vue'
import StatusBar from '@/components/StatusBar.vue'
import BottomNav from '@/components/BottomNav.vue'
import { profileData } from '@/testData'

const router = useRouter()

// 用真实登录用户名覆盖 testData 里的假名
const profile = {
  ...profileData.profile,
  name: localStorage.getItem('username') || profileData.profile.name,
}
const savedSchemes = ref(profileData.savedSchemes)
const exportRecords = ref(profileData.exportRecords)
const menuItems = profileData.menuItems

function onMenuClick(key: string) {
  if (key === 'feedback') {
    // 意见反馈
  } else if (key === 'settings') {
    // 设置
  } else if (key === 'about') {
    // 关于
  }
}

async function onLogout() {
  try {
    await ElMessageBox.confirm(
      '退出后需要重新登录，确定要继续吗？',
      '提示',
      {
        confirmButtonText: '退出登录',
        cancelButtonText: '取消',
        confirmButtonClass: 'logout-confirm-btn',
        type: 'warning',
      }
    )
    // 清除本地认证状态
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    // 跳转到登录页
    router.push('/login')
  } catch {
    // 用户取消，什么都不做
  }
}

function onNavChange(key: string) {
  if (key === 'home') router.push('/score-entry')
  else if (key === 'scheme') router.push('/scheme')
  else if (key === 'validation') router.push('/validation')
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
  padding: 8px 24px 4px;
}
.page__title {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  color: var(--color-text-primary);
}

/* ===== 用户信息卡片 ===== */
.profile-card {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 8px 16px;
  padding: 16px;
  background: var(--color-white);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border-light);
}
.profile-card__avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--color-primary-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-primary);
  flex-shrink: 0;
}
.profile-card__info {
  flex: 1;
  min-width: 0;
}
.profile-card__name {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--color-text-primary);
}
.profile-card__meta {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  font-size: var(--font-size-sm);
  color: var(--color-text-tertiary);
}
.profile-card__dot {
  color: var(--color-border);
}
.profile-card__edit {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-tertiary);
  cursor: pointer;
  transition: all 0.2s;
}
.profile-card__edit:hover {
  background: var(--color-fill);
  color: var(--color-text-primary);
}

/* ===== 数据概览 ===== */
.stats-row {
  display: flex;
  margin: 12px 16px;
  padding: 16px;
  background: var(--color-white);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border-light);
}
.stat-item {
  flex: 1;
  text-align: center;
  position: relative;
}
.stat-item:not(:last-child)::after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 32px;
  background: var(--color-border-light);
}
.stat-item__num {
  display: block;
  font-size: var(--font-size-2xl);
  font-weight: 700;
  color: var(--color-primary);
  line-height: 1.2;
}
.stat-item__unit {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--color-text-tertiary);
}
.stat-item__label {
  display: block;
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  margin-top: 4px;
}

/* ===== 通用 Section ===== */
.section {
  margin: 4px 16px;
}
.section__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 4px 8px;
}
.section__title {
  font-size: var(--font-size-md);
  font-weight: 600;
  color: var(--color-text-primary);
}
.section__more {
  font-size: var(--font-size-sm);
  color: var(--color-primary);
  cursor: pointer;
}

/* ===== 方案列表 ===== */
.scheme-list {
  background: var(--color-white);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border-light);
  overflow: hidden;
}
.scheme-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  cursor: pointer;
  transition: background 0.15s;
}
.scheme-item:not(:last-child) {
  border-bottom: 1px solid var(--color-border-light);
}
.scheme-item:hover {
  background: var(--color-primary-soft);
}
.scheme-item__date {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
}
.scheme-item__desc {
  font-size: var(--font-size-base);
  font-weight: 500;
  color: var(--color-text-primary);
  margin-top: 2px;
}
.scheme-item__right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.scheme-item__count {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}
.scheme-item__score {
  font-size: var(--font-size-sm);
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--radius-full);
}
.scheme-item__score--good {
  background: var(--color-success-light);
  color: var(--color-success);
}
.scheme-item__score--medium {
  background: var(--color-warning-light);
  color: var(--color-warning);
}
.scheme-item__score--low {
  background: var(--color-danger-light);
  color: var(--color-danger);
}

/* ===== 导出列表 ===== */
.export-list {
  background: var(--color-white);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border-light);
  overflow: hidden;
}
.export-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  cursor: pointer;
  transition: background 0.15s;
}
.export-item:not(:last-child) {
  border-bottom: 1px solid var(--color-border-light);
}
.export-item:hover {
  background: var(--color-fill);
}
.export-item__icon {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.export-item__icon--pdf {
  background: #FEF2F2;
  color: #EF4444;
}
.export-item__icon--image {
  background: #F0FDF4;
  color: #10B981;
}
.export-item__info {
  flex: 1;
  min-width: 0;
}
.export-item__name {
  font-size: var(--font-size-base);
  font-weight: 500;
  color: var(--color-text-primary);
}
.export-item__meta {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  margin-top: 2px;
}
.export-item__action {
  color: var(--color-text-tertiary);
  cursor: pointer;
  transition: color 0.15s;
}
.export-item__action:hover {
  color: var(--color-primary);
}

/* ===== 功能入口菜单 ===== */
.menu-list {
  background: var(--color-white);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border-light);
  overflow: hidden;
}
.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  cursor: pointer;
  transition: background 0.15s;
}
.menu-item:not(:last-child) {
  border-bottom: 1px solid var(--color-border-light);
}
.menu-item:hover {
  background: var(--color-fill);
}
.menu-item__icon {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.menu-item__icon--info {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}
.menu-item__icon--neutral {
  background: var(--color-fill);
  color: var(--color-text-secondary);
}
.menu-item__label {
  font-size: var(--font-size-base);
  font-weight: 500;
  color: var(--color-text-primary);
}
.menu-item__extra {
  margin-left: auto;
  font-size: var(--font-size-sm);
  color: var(--color-text-tertiary);
}
.menu-item__arrow {
  color: var(--color-text-tertiary);
}

/* ===== 退出登录 ===== */
.logout-section {
  padding: 24px 16px 12px;
}
.logout-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border: none;
  background: var(--color-fill);
  border-radius: var(--radius-xl);
  color: var(--color-text-secondary);
  font-size: var(--font-size-base);
  font-family: var(--font-family-primary);
  cursor: pointer;
  transition: all 0.2s;
}
.logout-btn:hover {
  background: #FEE2E2;
  color: #EF4444;
}
</style>
