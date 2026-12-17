import { expect, test } from '@playwright/test';

test('switch gate mid-route, go back, arrive and restart', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (error) => errors.push(error));
  const button = (name: string) => page.getByRole('button', { name });
  await page.goto('/');
  await expect(page.getByText('剩余 240 米')).toBeVisible();
  await button('下一步').click();
  await expect(page.getByText('剩余 160 米')).toBeVisible();
  await button('切换登机口').click();
  await button('B16').click();
  await expect(page.getByText('剩余 300 米')).toBeVisible();
  await button('下一步').click();
  await button('上一步').click();
  await expect(page.getByText('直行至咖啡店')).toBeVisible();
  await button('下一步').click();
  await button('下一步').click();
  await button('确认到达').click();
  await expect(page.getByText('已到达 B16 登机口')).toBeVisible();
  await button('重新开始').click();
  await expect(page.getByText('剩余 300 米')).toBeVisible();
  expect(errors).toEqual([]);
});
