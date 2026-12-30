import { expect, test } from '@playwright/test';
import { testApiPort } from './start-test-api.ts';

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => localStorage.setItem('tour-seen', 'yes'));
  await context.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    url.port = String(testApiPort);
    await route.continue({ url: url.href });
  });
});

test('a new step is on the floor, a lot goes through it, and it can go away', async ({
  page,
}) => {
  await page.goto('/factories/2/settings');
  await page.getByRole('button', { name: 'Add a step' }).click();
  await page.getByLabel('Name', { exact: true }).fill('embroidery');
  await page
    .getByRole('group', { name: 'Comes right before' })
    .getByText('washing')
    .click();
  await page.getByTitle('embroidery').click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(
    page.getByRole('region', { name: 'Steps' }).getByRole('listitem'),
  ).toHaveCount(7);

  await page.getByRole('link', { name: 'Floor', exact: true }).click();
  const stitching = page.getByRole('region', { name: 'stitching' });
  const lot = (await stitching
    .getByRole('button')
    .first()
    .textContent())!.match(/Lot \d+/)![0];
  await stitching.getByRole('button', { name: lot }).click();
  await page.getByRole('button', { name: 'Move to embroidery' }).click();
  const embroidery = page.getByRole('region', { name: 'embroidery' });
  await expect(embroidery.getByRole('button', { name: lot })).toBeVisible();

  // A step that still has a lot stays.
  await page.getByRole('link', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Remove embroidery' }).click();
  await page.getByRole('button', { name: 'Remove', exact: true }).click();
  const problem = page.getByRole('dialog').getByRole('alert');
  await expect(problem).not.toBeEmpty();
  await page.getByRole('button', { name: 'Cancel' }).click();

  await page.getByRole('link', { name: 'Floor', exact: true }).click();
  await embroidery.getByRole('button', { name: lot }).click();
  await page.getByRole('button', { name: 'Move to washing' }).click();
  await expect(page.getByText('Moved to washing.')).toBeVisible();
  await page.getByRole('link', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Remove embroidery' }).click();
  await page.getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(
    page.getByRole('region', { name: 'Steps' }).getByRole('listitem'),
  ).toHaveCount(6);
});

test('a person can be added, changed and removed', async ({ page }) => {
  await page.goto('/factories/1/people');
  await page.getByRole('button', { name: 'Add a person' }).click();
  await page.getByLabel('Name', { exact: true }).fill('Priya');
  await page.getByRole('dialog').getByText('worker').click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();

  await page
    .getByRole('region', { name: 'Workers' })
    .getByRole('link', { name: 'Priya' })
    .click();
  await page.getByRole('button', { name: 'Edit profile' }).click();
  await page.getByLabel('Name', { exact: true }).fill('Priya K');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Priya K' })).toBeVisible();

  await page.getByRole('button', { name: 'Remove' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Remove' })
    .click();
  await expect(page.getByRole('heading', { name: 'People' })).toBeVisible();
  await expect(page.getByText('Priya K')).toBeHidden();
});

test('the owner can change the profile, and the sidebar shows it', async ({
  page,
}) => {
  await page.goto('/factories/2');
  await page
    .getByRole('navigation')
    .getByRole('link', { name: /Owner$/ })
    .click();
  await page.getByRole('button', { name: 'Edit profile' }).click();
  await page.getByLabel('Name', { exact: true }).fill('Sam Test');
  // A slow connection: the button says that it is still busy.
  await page.route('**/api/**', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    await route.fallback();
  });
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Saving' })).toBeDisabled();
  await expect(
    page.getByRole('navigation').getByRole('link', { name: 'Sam Test' }),
  ).toBeVisible();
});

test('only the box scrolls, never the whole page', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1366, height: 650 });
  await page.goto('/factories/1');
  for (const name of ['Settings', 'People', 'Floor']) {
    await page.getByRole('link', { name, exact: true }).click();
    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toContainText(new RegExp(name, 'i'));
    const tooHigh = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight,
    );
    expect(tooHigh, name).toBe(0);
  }
  expect(errors).toEqual([]);
});

test('a new lot starts in the first column', async ({ page }) => {
  await page.goto('/factories/1');
  await page.getByRole('button', { name: 'Add a lot' }).click();
  await expect(page.getByLabel('Lot number')).toHaveValue('107');
  await page.getByLabel('Pieces').fill('150');
  const name = page.getByRole('textbox', { name: 'Garment name' });
  await page.getByRole('dialog').getByText('Skirt', { exact: true }).click();
  await expect(name).toHaveValue('Skirt');
  await name.fill('Dotted skirt');
  await expect(page.getByRole('radio', { name: 'Skirt' })).toBeChecked();
  await page.getByRole('dialog').getByText('Nila Kids').click();
  await page.getByTitle('dots').click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  const lot = page
    .getByRole('region', { name: 'cutting' })
    .getByRole('button', { name: 'Lot 107' });
  await expect(lot).toContainText('Dotted skirt');
  await expect(lot).toContainText('150 pcs');

  const message = page.getByText('Added lot 107.');
  await expect(message).toBeVisible();
  await expect(message).toBeHidden();
});

test('a click next to a window or the lot panel closes it', async ({
  page,
}) => {
  await page.goto('/factories/1');
  await page.getByRole('button', { name: 'Add a lot' }).click();
  const box = (await page.getByRole('dialog').boundingBox())!;
  // The edge inside the window, and a press that starts inside, keep it open.
  await page.mouse.click(box.x + 6, box.y + 6);
  await page.mouse.move(box.x + 40, box.y + 40);
  await page.mouse.down();
  await page.mouse.move(box.x - 40, box.y + 40);
  await page.mouse.up();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.mouse.click(box.x - 40, box.y + 40);
  await expect(page.getByRole('dialog')).toBeHidden();

  await page.getByRole('button', { name: 'Lot 093' }).click();
  const panel = page.getByRole('complementary', { name: 'Lot 093' });
  await expect(panel).toBeVisible();
  await page.getByRole('heading', { name: 'Factory floor' }).click();
  await expect(panel).toBeHidden();
});
