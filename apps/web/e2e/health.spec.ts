import { expect, test } from '@playwright/test';

test('the page shows the answer from /api/health', async ({ page }) => {
  await page.route('**/api/health', (route) =>
    route.fulfill({ json: { status: 'ok', database: 'ok' } }),
  );
  await page.goto('/');
  await expect(page.getByRole('status')).toHaveText('Status: ok, database: ok');
});
