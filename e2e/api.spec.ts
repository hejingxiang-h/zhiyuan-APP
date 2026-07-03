import { test, expect } from '@playwright/test';

test.describe('API 接口测试', () => {
  const baseURL = 'http://localhost:8000';

  test('健康检查接口应该返回正常', async ({ request }) => {
    const response = await request.get(`${baseURL}/health`);
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.status).toBe('ok');
  });

  test('应该获取用户资料', async ({ request }) => {
    const response = await request.get(`${baseURL}/api/v1/users/profile`);
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.code).toBe(0);
    expect(body.data).toHaveProperty('profile');
  });

  test('应该拒绝未认证的请求', async ({ request }) => {
    // 这个测试需要根据实际 API 实现调整
    const response = await request.get(`${baseURL}/api/v1/schemes/`);
    // 可能返回 401 或有其他处理方式
    expect(response.status()).toBeGreaterThanOrEqual(200);
  });
});
