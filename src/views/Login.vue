<template>
  <div class="auth-page">
    <!-- 品牌头部 -->
    <div class="auth-brand">
      <div class="auth-brand__icon">
        <svg viewBox="0 0 40 40" fill="none" class="auth-brand__logo">
          <rect width="40" height="40" rx="10" fill="white" fill-opacity="0.2"/>
          <path d="M12 28V16L20 12L28 16V28L20 32L12 28Z" stroke="white" stroke-width="1.5" fill="none"/>
          <path d="M20 20L15 22.5V27.5L20 30" stroke="white" stroke-width="1.5" fill="none"/>
          <circle cx="20" cy="16" r="2" fill="white"/>
        </svg>
      </div>
      <h1 class="auth-brand__title">智愿</h1>
      <p class="auth-brand__tagline">科学规划，从容填报</p>
    </div>

    <!-- Tab 切换器 -->
    <div class="auth-tabs">
      <button
        class="auth-tab"
        :class="{ 'auth-tab--active': activeTab === 'login' }"
        @click="switchTab('login')"
      >
        登录
      </button>
      <button
        class="auth-tab"
        :class="{ 'auth-tab--active': activeTab === 'register' }"
        @click="switchTab('register')"
      >
        注册
      </button>
      <div class="auth-tabs__indicator" :class="'auth-tabs__indicator--' + activeTab" />
    </div>

    <!-- 表单卡片 -->
    <div class="auth-card">
      <!-- ======== 登录表单 ======== -->
      <transition name="form-fade" mode="out-in">
        <div v-if="activeTab === 'login'" key="login" class="auth-form">
          <div class="form-group">
            <label class="form-label">用户名</label>
            <div class="form-input-wrap">
              <span class="form-input__prefix">
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
                  <circle cx="8" cy="5" r="3" stroke="currentColor" stroke-width="1.3"/>
                  <path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                </svg>
              </span>
              <input
                v-model="loginForm.username"
                class="form-input"
                type="text"
                placeholder="请输入用户名"
                autocomplete="username"
              />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">密码</label>
            <div class="form-input-wrap">
              <span class="form-input__prefix">
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
                  <rect x="2.5" y="6.5" width="11" height="8" rx="1.5" stroke="currentColor" stroke-width="1.3"/>
                  <circle cx="8" cy="10.5" r="1" fill="currentColor"/>
                  <path d="M5 6.5V4.5a3 3 0 0 1 6 0v2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                </svg>
              </span>
              <input
                v-model="loginForm.password"
                class="form-input"
                :type="showPwd ? 'text' : 'password'"
                placeholder="请输入密码"
                autocomplete="current-password"
              />
              <button class="form-input__suffix" @click="showPwd = !showPwd" type="button">
                <svg v-if="showPwd" viewBox="0 0 16 16" width="16" height="16" fill="none">
                  <path d="M2 8s2.5-4.5 6-4.5S14 8 14 8s-2.5 4.5-6 4.5S2 8 2 8z" stroke="currentColor" stroke-width="1.3"/>
                  <circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.3"/>
                </svg>
                <svg v-else viewBox="0 0 16 16" width="16" height="16" fill="none">
                  <path d="M2 8s2.5-4.5 6-4.5S14 8 14 8s-2.5 4.5-6 4.5S2 8 2 8z" stroke="currentColor" stroke-width="1.3"/>
                  <circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.3"/>
                  <line x1="2" y1="2" x2="14" y2="14" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                </svg>
              </button>
            </div>
          </div>

          <button
            v-ripple
            class="auth-submit"
            :disabled="loginLoading"
            @click="handleLogin"
          >
            <span v-if="!loginLoading">登 录</span>
            <span v-else class="auth-submit__loading">
              <span class="spinner" /> 登录中...
            </span>
          </button>
        </div>

        <!-- ======== 注册表单 ======== -->
        <div v-else key="register" class="auth-form">
          <div class="form-group">
            <label class="form-label">用户名</label>
            <div class="form-input-wrap">
              <span class="form-input__prefix">
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
                  <circle cx="8" cy="5" r="3" stroke="currentColor" stroke-width="1.3"/>
                  <path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                </svg>
              </span>
              <input
                v-model="registerForm.username"
                class="form-input"
                type="text"
                placeholder="3-20个字符"
                autocomplete="username"
              />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">邮箱</label>
            <div class="form-input-wrap">
              <span class="form-input__prefix">
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
                  <rect x="1" y="3" width="14" height="10" rx="1.5" stroke="currentColor" stroke-width="1.3"/>
                  <path d="M1 4l5.8 4.3a2 2 0 0 0 2.4 0L15 4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                </svg>
              </span>
              <input
                v-model="registerForm.email"
                class="form-input"
                type="email"
                placeholder="请输入邮箱地址"
                autocomplete="email"
              />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">密码</label>
            <div class="form-input-wrap">
              <span class="form-input__prefix">
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
                  <rect x="2.5" y="6.5" width="11" height="8" rx="1.5" stroke="currentColor" stroke-width="1.3"/>
                  <path d="M5 6.5V4.5a3 3 0 0 1 6 0v2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                </svg>
              </span>
              <input
                v-model="registerForm.password"
                class="form-input"
                :type="showRegPwd ? 'text' : 'password'"
                placeholder="至少6个字符"
                autocomplete="new-password"
              />
              <button class="form-input__suffix" @click="showRegPwd = !showRegPwd" type="button">
                <svg v-if="showRegPwd" viewBox="0 0 16 16" width="16" height="16" fill="none">
                  <path d="M2 8s2.5-4.5 6-4.5S14 8 14 8s-2.5 4.5-6 4.5S2 8 2 8z" stroke="currentColor" stroke-width="1.3"/>
                  <circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.3"/>
                </svg>
                <svg v-else viewBox="0 0 16 16" width="16" height="16" fill="none">
                  <path d="M2 8s2.5-4.5 6-4.5S14 8 14 8s-2.5 4.5-6 4.5S2 8 2 8z" stroke="currentColor" stroke-width="1.3"/>
                  <line x1="2" y1="2" x2="14" y2="14" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                </svg>
              </button>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">确认密码</label>
            <div class="form-input-wrap">
              <span class="form-input__prefix">
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
                  <path d="M3 8l3 3 7-7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
              <input
                v-model="registerForm.confirmPassword"
                class="form-input"
                type="password"
                placeholder="请再次输入密码"
                autocomplete="new-password"
              />
            </div>
          </div>

          <button
            v-ripple
            class="auth-submit"
            :disabled="registerLoading"
            @click="handleRegister"
          >
            <span v-if="!registerLoading">注 册</span>
            <span v-else class="auth-submit__loading">
              <span class="spinner" /> 注册中...
            </span>
          </button>
        </div>
      </transition>
    </div>

    <!-- 底部提示 -->
    <p class="auth-footer" v-if="activeTab === 'login'">
      还没有账号？<a @click="switchTab('register')">立即注册</a>
    </p>
    <p class="auth-footer" v-else>
      已有账号？<a @click="switchTab('login')">立即登录</a>
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'

const router = useRouter()
const route = useRoute()

/* ---- 表单状态 ---- */
const activeTab = ref<'login' | 'register'>('login')
const showPwd = ref(false)
const showRegPwd = ref(false)
const loginLoading = ref(false)
const registerLoading = ref(false)

const loginForm = reactive({ username: '', password: '' })
const registerForm = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
})

/* ---- Tab 切换 + URL 同步 ---- */
function switchTab(tab: 'login' | 'register') {
  activeTab.value = tab
  // 清空表单，避免视觉残留
  if (tab === 'login') {
    registerForm.username = ''
    registerForm.email = ''
    registerForm.password = ''
    registerForm.confirmPassword = ''
  } else {
    loginForm.username = ''
    loginForm.password = ''
  }
}

onMounted(() => {
  if (route.query.tab === 'register') {
    activeTab.value = 'register'
  }
})

/* ---- 登录 ---- */
async function handleLogin() {
  if (!loginForm.username.trim()) {
    ElMessage.warning('请输入用户名')
    return
  }
  if (!loginForm.password) {
    ElMessage.warning('请输入密码')
    return
  }

  loginLoading.value = true
  try {
    const response = await request.post('/api/v1/auth/login', {
      username: loginForm.username,
      password: loginForm.password,
    })

    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token)
      localStorage.setItem('username', loginForm.username)
      ElMessage.success('登录成功！')
      router.push('/')
    }
  } catch (error: any) {
    ElMessage.error(error.response?.data?.detail || '登录失败，请检查用户名和密码')
  } finally {
    loginLoading.value = false
  }
}

/* ---- 注册 ---- */
async function handleRegister() {
  if (!registerForm.username.trim()) {
    ElMessage.warning('请输入用户名')
    return
  }
  if (registerForm.username.trim().length < 3 || registerForm.username.trim().length > 20) {
    ElMessage.warning('用户名长度为3-20个字符')
    return
  }
  if (!registerForm.email.trim()) {
    ElMessage.warning('请输入邮箱')
    return
  }
  const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailReg.test(registerForm.email)) {
    ElMessage.warning('请输入正确的邮箱格式')
    return
  }
  if (!registerForm.password) {
    ElMessage.warning('请输入密码')
    return
  }
  if (registerForm.password.length < 6) {
    ElMessage.warning('密码长度至少6个字符')
    return
  }
  if (registerForm.password !== registerForm.confirmPassword) {
    ElMessage.warning('两次输入密码不一致')
    return
  }

  registerLoading.value = true
  try {
    await request.post('/api/v1/auth/register', {
      username: registerForm.username,
      password: registerForm.password,
      email: registerForm.email,
    })

    ElMessage.success('注册成功！即将跳转到登录...')
    setTimeout(() => {
      switchTab('login')
      // 自动回填用户名方便登录
      loginForm.username = registerForm.username
    }, 1500)
  } catch (error: any) {
    ElMessage.error(error.response?.data?.detail || '注册失败，请稍后重试')
  } finally {
    registerLoading.value = false
  }
}
</script>

<style scoped>
/* ============================
   认证页 — 品牌设计系统对齐
   ============================ */

.auth-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  padding: 0 24px 40px;
  background: var(--color-bg);
  font-family: var(--font-family-primary);
}

/* ----- 品牌头部 ----- */
.auth-brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 60px;
  padding-bottom: 32px;
}

.auth-brand__icon {
  width: 64px;
  height: 64px;
  border-radius: var(--radius-2xl);
  background: linear-gradient(135deg, #014DB2 0%, #3B82F6 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
  box-shadow: 0 8px 24px rgba(1, 77, 178, 0.25);
}

.auth-brand__logo {
  width: 40px;
  height: 40px;
}

.auth-brand__title {
  font-size: var(--font-size-3xl);
  font-weight: 700;
  color: var(--color-text-primary);
  letter-spacing: 2px;
  margin-bottom: 4px;
}

.auth-brand__tagline {
  font-size: var(--font-size-sm);
  color: var(--color-text-tertiary);
  letter-spacing: 0.5px;
}

/* ----- Tab 切换器 ----- */
.auth-tabs {
  position: relative;
  display: flex;
  width: 100%;
  max-width: 327px;
  background: var(--color-fill);
  border-radius: var(--radius-lg);
  padding: 3px;
  margin-bottom: 20px;
}

.auth-tab {
  flex: 1;
  padding: 9px 0;
  border: none;
  background: transparent;
  font-size: var(--font-size-md);
  font-weight: 500;
  color: var(--color-text-tertiary);
  cursor: pointer;
  border-radius: calc(var(--radius-lg) - 3px);
  transition: color 0.2s ease;
  font-family: var(--font-family-primary);
  position: relative;
  z-index: 1;
}

.auth-tab--active {
  color: var(--color-white);
}

.auth-tabs__indicator {
  position: absolute;
  top: 3px;
  height: calc(100% - 6px);
  width: calc(50% - 3px);
  background: var(--color-primary);
  border-radius: calc(var(--radius-lg) - 3px);
  transition: transform 0.28s cubic-bezier(0.2, 0.9, 0.4, 1);
  box-shadow: 0 2px 8px rgba(1, 77, 178, 0.3);
}

.auth-tabs__indicator--register {
  transform: translateX(100%);
}

/* ----- 表单卡片 ----- */
.auth-card {
  width: 100%;
  max-width: 327px;
  background: var(--color-white);
  border-radius: var(--radius-xl);
  padding: 24px 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border-light);
  overflow: hidden;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ----- 表单组 ----- */
.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text-primary);
  letter-spacing: 0.3px;
}

.form-input-wrap {
  display: flex;
  align-items: center;
  gap: 0;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  overflow: hidden;
}

.form-input-wrap:focus-within {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(1, 77, 178, 0.08);
  background: var(--color-white);
}

.form-input__prefix {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  flex-shrink: 0;
  color: var(--color-text-tertiary);
  transition: color 0.2s ease;
}

.form-input-wrap:focus-within .form-input__prefix {
  color: var(--color-primary);
}

.form-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  padding: 11px 4px 11px 0;
  font-size: var(--font-size-base);
  font-family: var(--font-family-primary);
  color: var(--color-text-primary);
  min-width: 0;
}

.form-input::placeholder {
  color: var(--color-text-tertiary);
  font-size: var(--font-size-sm);
}

.form-input__suffix {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  flex-shrink: 0;
  border: none;
  background: transparent;
  color: var(--color-text-tertiary);
  cursor: pointer;
  padding: 0;
  transition: color 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.form-input__suffix:hover {
  color: var(--color-text-secondary);
}

/* ----- 提交按钮 ----- */
.auth-submit {
  width: 100%;
  padding: 12px 0;
  border: none;
  background: var(--color-primary);
  color: var(--color-white);
  font-size: var(--font-size-md);
  font-weight: 600;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-family: var(--font-family-primary);
  letter-spacing: 4px;
  margin-top: 4px;
  transition: background 0.15s ease, box-shadow 0.15s ease;
  box-shadow: 0 4px 12px rgba(1, 77, 178, 0.25);
}

.auth-submit:hover:not(:disabled) {
  background: #0140A0;
  box-shadow: 0 6px 16px rgba(1, 77, 178, 0.35);
}

.auth-submit:active:not(:disabled) {
  transform: scale(0.97);
}

.auth-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.auth-submit__loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  letter-spacing: 2px;
}

/* 旋转小点 */
.spinner {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ----- 底部链接 ----- */
.auth-footer {
  margin-top: 20px;
  font-size: var(--font-size-sm);
  color: var(--color-text-tertiary);
  letter-spacing: 0.3px;
}

.auth-footer a {
  color: var(--color-primary);
  font-weight: 500;
  cursor: pointer;
  text-decoration: none;
}

.auth-footer a:hover {
  text-decoration: underline;
}

/* ----- 表单切换动画 ----- */
.form-fade-enter-active {
  animation: form-in 0.25s cubic-bezier(0.2, 0.9, 0.4, 1);
}

.form-fade-leave-active {
  animation: form-out 0.18s cubic-bezier(0.4, 0, 0.6, 1);
}

@keyframes form-in {
  0%   { opacity: 0; transform: translateY(8px); }
  100% { opacity: 1; transform: translateY(0); }
}

@keyframes form-out {
  0%   { opacity: 1; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(-6px); }
}

/* ----- 无障碍 ----- */
@media (prefers-reduced-motion: reduce) {
  .auth-tabs__indicator,
  .form-fade-enter-active,
  .form-fade-leave-active {
    animation: none !important;
    transition: none !important;
  }
  .spinner {
    animation: none !important;
    display: none;
  }
}
</style>
