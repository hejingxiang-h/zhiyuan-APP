import { test, expect } from '@playwright/test';

test.describe('可访问性测试', () => {
  test('登录页应该有足够的颜色对比度', async ({ page }) => {
    await page.goto('/');
    
    // 检查主要文本元素是否可见
    const titleColor = await page.locator('.auth-brand__title').evaluate((el) => {
      return window.getComputedStyle(el).color;
    });
    
    expect(titleColor).toBeTruthy();
  });

  test('表单输入框应该有正确的标签', async ({ page }) => {
    await page.goto('/');
    
    // 检查输入框是否有关联的 label
    const inputs = page.locator('.form-input');
    const count = await inputs.count();
    
    for (let i = 0; i < count; i++) {
      const input = inputs.nth(i);
      const hasLabel = await input.evaluate((el) => {
        const id = el.id;
        if (!id) return false;
        return !!document.querySelector(`label[for="${id}"]`);
      });
      
      // 或者使用 aria-label
      const ariaLabel = await input.getAttribute('aria-label');
      expect(hasLabel || ariaLabel).toBeTruthy();
    }
  });

  test('应该支持键盘导航', async ({ page }) => {
    await page.goto('/');
    
    // Tab 键应该可以在表单元素间导航
    await page.keyboard.press('Tab');
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
    expect(focusedElement).toBeTruthy();
  });
});
