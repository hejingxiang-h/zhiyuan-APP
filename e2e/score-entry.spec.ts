import { test, expect } from '@playwright/test';

test.describe('成绩录入页面', () => {
  test.beforeEach(async ({ page }) => {
    // 模拟已登录状态
    await page.addInitScript(() => {
      localStorage.setItem('token', 'fake-jwt-token');
      localStorage.setItem('username', 'testuser');
    });
    await page.goto('/score-entry');
  });

  test('应该显示成绩录入表单', async ({ page }) => {
    await expect(page.locator('.page__title')).toHaveText('智愿');
    await expect(page.locator('.form-row__label').first()).toHaveText('所在省份');
    await expect(page.locator('.form-row__label').nth(1)).toHaveText('选科类型');
  });

  test('应该打开省份选择器', async ({ page }) => {
    await page.locator('.form-row--clickable').first().click();
    await expect(page.locator('.el-dialog')).toBeVisible();
    await expect(page.locator('.province-grid')).toBeVisible();
  });

  test('应该选择省份', async ({ page }) => {
    await page.locator('.form-row--clickable').first().click();
    await page.locator('.province-item').filter({ hasText: '北京市' }).click();
    await expect(page.locator('.form-row__value-text').first()).toHaveText('北京市');
  });

  test('应该选择选科类型', async ({ page }) => {
    await page.locator('.pill').filter({ hasText: '3+3' }).click();
    await expect(page.locator('.pill--active')).toHaveText('3+3');
  });

  test('应该输入分数', async ({ page }) => {
    const scoreInput = page.locator('.score-input__field');
    await scoreInput.fill('650');
    await expect(scoreInput).toHaveValue('650');
  });

  test('应该限制分数范围', async ({ page }) => {
    const scoreInput = page.locator('.score-input__field');
    await scoreInput.fill('800');
    await expect(scoreInput).toHaveValue('750'); // 最大值
  });
});
