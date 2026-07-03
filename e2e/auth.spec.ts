import { test, expect } from '@playwright/test';

test.describe('用户认证流程', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('应该重定向到登录页 when 未登录访问首页', async ({ page }) => {
    await expect(page).toHaveURL(/.*\/login/);
    await expect(page.locator('.auth-brand__title')).toHaveText('智愿');
  });

  test('应该显示登录和注册标签页', async ({ page }) => {
    await expect(page.locator('.auth-tab').first()).toHaveText('登录');
    await expect(page.locator('.auth-tab').last()).toHaveText('注册');
  });

  test('应该切换到注册表单', async ({ page }) => {
    await page.locator('.auth-tab').last().click();
    await expect(page.locator('.auth-tab--active').last()).toHaveText('注册');
    await expect(page.locator('input[placeholder*="用户名"]').first()).toBeVisible();
  });

  test('应该显示表单验证错误 when 提交空登录表单', async ({ page }) => {
    await page.locator('.auth-submit').first().click();
    // Element Plus 会显示警告消息
    await expect(page.locator('.el-message')).toContainText('请输入用户名');
  });

  test('应该切换密码可见性', async ({ page }) => {
    const passwordInput = page.locator('input[type="password"]').first();
    const toggleBtn = page.locator('.form-input__suffix').first();
    
    await expect(passwordInput).toHaveAttribute('type', 'password');
    await toggleBtn.click();
    await expect(page.locator('input[type="text"]').first()).toBeVisible();
  });
});
