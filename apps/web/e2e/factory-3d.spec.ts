import { expect, test, type Page } from '@playwright/test';
import { testApiPort } from './start-test-api.ts';

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => localStorage.setItem('tour-seen', 'yes'));
  await context.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    url.port = String(testApiPort);
    await route.continue({ url: url.href });
  });
});

const open3D = (page: Page) =>
  page.getByRole('button', { name: '3D', exact: true }).click();

const isReady = (page: Page) =>
  expect(page.getByText('Building the 3D factory')).toBeHidden({
    timeout: 20_000,
  });

const needsGraphicsCard = () =>
  test.skip(!!process.env.CI, 'The build server has no graphics card.');

test('the board does not download the 3D code or the models', async ({
  page,
}) => {
  const files: string[] = [];
  let has3DCode = false;
  page.on('response', async (response) => {
    files.push(response.url());
    if (response.url().includes('.js')) {
      const code = await response.text().catch(() => '');
      has3DCode ||= code.includes('WebGLRenderer');
    }
  });
  await page.goto('/factories/2');
  await expect(page.getByRole('region', { name: 'cutting' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(has3DCode).toBe(false);
  expect(files.filter((url) => url.endsWith('.glb'))).toEqual([]);

  await open3D(page);
  await expect(page.getByText('Building the 3D factory')).toBeVisible();
  await expect
    .poll(() => files.filter((url) => url.endsWith('.glb')).length)
    .toBe(13);
  await expect.poll(() => has3DCode).toBe(true);
});

test('a move in 3D is also on the board', async ({ page }) => {
  needsGraphicsCard();
  await page.goto('/factories/2');
  await open3D(page);
  await isReady(page);
  const lot = page.getByRole('button', { name: /^Lot \d+, .*in cutting/ });
  const name = (await lot.first().getAttribute('aria-label'))!;
  const number = name.match(/^Lot \d+/)![0];

  // Lots without missing pieces are chosen with the keyboard, or on their cart.
  await lot.first().press('Enter');
  await expect(page.getByRole('heading', { name: number })).toBeVisible();
  await page.getByRole('button', { name: 'Move to stitching' }).click();
  await expect(page.getByText('Moved to stitching.')).toBeVisible();
  await expect(
    page.getByRole('button', {
      name: new RegExp(`^${number}, .*in stitching`),
    }),
  ).toBeAttached();

  await page.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Board', exact: true }).click();
  await expect(
    page
      .getByRole('region', { name: 'stitching' })
      .getByRole('button', { name: number }),
  ).toBeVisible();
});

test('a click on a cart opens its lot', async ({ page }) => {
  needsGraphicsCard();
  await page.goto('/factories/1');
  await open3D(page);
  await isReady(page);
  // One lot alone, so that no other label is in front of its cart.
  await page.getByLabel('Find a lot').fill('102');
  const lot = page.locator('[data-cart]');
  await expect(lot).toHaveCount(1);
  await expect(lot).toHaveAttribute('style', /translate/);
  const number = (await lot.getAttribute('aria-label'))!.split(',')[0]!;
  // Waits until the cart stands still. It rolls to the first place.
  let above = (await lot.boundingBox())!;
  await expect(async () => {
    const before = above;
    await page.waitForTimeout(200);
    above = (await lot.boundingBox())!;
    expect(above).toEqual(before);
  }).toPass();
  // The cart is just below its label.
  await page.mouse.click(above.x + above.width / 2, above.y + above.height + 4);
  await expect(page.getByRole('heading', { name: number })).toBeVisible();
});

test('a device without 3D gets a message and the board', async ({
  page,
  context,
}) => {
  await context.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/factories/1');
  await open3D(page);
  await expect(page.getByText('This device cannot show 3D.')).toBeVisible();
  await page.getByRole('button', { name: 'Show the board' }).click();
  await expect(page.getByRole('region', { name: 'cutting' })).toBeVisible();
});
