import { expect, test, type Page } from '@playwright/test';
import { testApiPort } from './start-test-api.ts';

test.beforeEach(async ({ context }) => {
  // The tour starts by itself on a first visit. Only its own test wants that.
  await context.addInitScript(() => localStorage.setItem('tour-seen', 'yes'));
  // The built site sends /api to the normal API. Send it to the test API instead.
  await context.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    url.port = String(testApiPort);
    await route.continue({ url: url.href });
  });
});

const column = (page: Page, name: string) => page.getByRole('region', { name });
const card = (page: Page, lot: string) =>
  page.getByRole('button', { name: `Lot ${lot}` });
const panel = (page: Page) => page.getByRole('complementary');

test('moves a lot to the next column and marks the missing pieces', async ({
  page,
}) => {
  await page.goto('/');
  await column(page, 'washing').getByText('Lot 101').click();
  await page.getByLabel('Pieces leaving washing').fill('472');
  await expect(
    page.getByText('This marks 8 pieces short in washing.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Move to quality check' }).click();

  await expect(page.getByText('Moved to quality check.')).toBeVisible();
  const moved = column(page, 'quality check').getByRole('button', {
    name: 'Lot 101',
  });
  await expect(moved).toContainText('472 pcs');
  await expect(moved).toContainText('28 short');
  await expect(panel(page)).toContainText(
    '20 went missing in stitching, 8 went missing in washing',
  );
  await expect(
    panel(page).getByRole('listitem').filter({ hasText: 'short' }),
  ).toHaveCount(2);
});

test('a double click moves a lot only once', async ({ page }) => {
  await page.goto('/factories/1');
  await card(page, '104').click();
  await page.getByRole('button', { name: 'Move to stitching' }).dblclick();
  await expect(page.getByText('Moved to stitching.')).toBeVisible();
  await page.reload();
  await expect(
    column(page, 'stitching').getByRole('button', { name: 'Lot 104' }),
  ).toBeVisible();
});

async function drag(page: Page, lot: string, toColumn: string) {
  const from = (await card(page, lot).boundingBox())!;
  const to = (await column(page, toColumn).boundingBox())!;
  await page.mouse.move(from.x + 40, from.y + 30);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, from.y + 60, { steps: 12 });
  await page.mouse.up();
}

test('dragging a lot to the next column asks for the pieces, then moves it', async ({
  page,
}) => {
  await page.goto('/factories/1');
  await card(page, '098').waitFor();
  await drag(page, '098', 'packing');

  const pieces = page.getByLabel('Pieces leaving quality check');
  await expect(pieces).toBeFocused();
  // The click that follows a drop must not take the focus away.
  await page.waitForTimeout(300);
  await expect(pieces).toBeFocused();
  await page.keyboard.type('350');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Moved to packing.')).toBeVisible();
  await expect(
    column(page, 'packing').getByRole('button', { name: 'Lot 098' }),
  ).toContainText('10 short');
});

test('a lot can not be dropped on any other column', async ({ page }) => {
  await page.goto('/factories/1');
  await card(page, '096').waitFor();
  await drag(page, '096', 'washing');
  await expect(panel(page)).toBeHidden();
  await expect(
    column(page, 'packing').getByRole('button', { name: 'Lot 096' }),
  ).toBeVisible();
});

test('the tour explains the board step by step', async ({ page }) => {
  await page.goto('/factories/1');
  await page.getByRole('button', { name: 'Tour' }).click();

  const tour = page.getByRole('dialog');
  await expect(tour).toContainText('1 of 7');
  for (let step = 2; step <= 7; step++) {
    await page.keyboard.press('Enter');
    await expect(tour).toContainText(`${step} of 7`);
    if (step === 4) await expect(page.locator('aside')).toBeVisible();
  }
  await page.getByRole('button', { name: 'Try it' }).click();
  await expect(tour).toBeHidden();
});

test('says so when someone else moved the lot first', async ({
  page,
  request,
}) => {
  await page.goto('/factories/1');
  await card(page, '102').click();
  const factory = `http://localhost:${testApiPort}/api/factories/1`;
  const board = await (await request.get(`${factory}/board`)).json();
  const { id } = board.lots.find(
    (lot: { lotNumber: string }) => lot.lotNumber === '102',
  );
  await request.post(`${factory}/lots/${id}/moves`, {
    data: { fromStage: 'stitching', piecesOut: 300 },
  });

  await page.getByRole('button', { name: 'Move to washing' }).click();
  await expect(
    page.getByText('Someone already moved this lot. Here is where it is now.'),
  ).toBeVisible();
  await expect(panel(page)).toContainText('Now in washing');
});

test('works with the keyboard alone', async ({ page }) => {
  await page.goto('/factories/1');
  await card(page, '097').focus();
  await page.keyboard.press('Enter');
  await expect(panel(page)).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Pieces leaving quality check')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel(page)).toBeHidden();
  await expect(card(page, '097')).toBeFocused();
});

test('the totals follow the filters and the factory', async ({ page }) => {
  await page.goto('/factories/1');
  await page.getByRole('button', { name: /Sutra Home/ }).click();
  await expect(
    page.getByText('2 lots: 2 in production, 0 dispatched'),
  ).toBeVisible();
  await page.getByRole('button', { name: /Switch factory/ }).click();
  await page.getByRole('link', { name: /Kite Apparel/ }).click();
  await expect(page).toHaveURL('/factories/2');
  await expect(
    page.getByText('7 lots: 6 in production, 1 dispatched'),
  ).toBeVisible();
});

test('shows a clear message when the API is down', async ({ page }) => {
  await page.route('**/api/**', (route) => route.abort());
  await page.goto('/factories/1');
  await expect(page.getByText('not answering right now')).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 360, height: 780 }, hasTouch: true });

  test('a supervisor moves a lot with the large keys', async ({ page }) => {
    await page.goto('/factories/1');
    await card(page, '103').tap();
    await expect(page).toHaveURL(/\/lots\/\d+\/move$/);
    await page.getByRole('button', { name: '−1', exact: true }).tap();
    await page.getByRole('button', { name: '−10' }).tap();
    await expect(
      page.getByText('This marks 11 pieces short in stitching.'),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Move to washing' }).tap();
    await expect(page.getByText('Saved in the lot history.')).toBeVisible();
    await expect(page.getByText('Now in washing')).toBeVisible();

    const width = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(width).toBe(360);
  });
});

test('the tour starts by itself on a first visit, and only then', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    url.port = String(testApiPort);
    await route.continue({ url: url.href });
  });
  await page.goto('/factories/1');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.reload();
  await expect(card(page, '106')).toBeVisible();
  await expect(page.getByRole('dialog')).toBeHidden();
  await context.close();
});

test('the sidebar shrinks to its icons and stays small', async ({ page }) => {
  await page.goto('/factories/1');
  await page.getByRole('button', { name: 'Shrink the sidebar' }).click();
  const width = async () =>
    (await page.getByRole('navigation', { name: 'Main' }).boundingBox())!.width;
  await expect.poll(width).toBe(70);
  await page.reload();
  // The words are gone, but the buttons still have their names.
  await page
    .getByRole('navigation')
    .getByRole('button', { name: 'Nila Kids' })
    .click();
  await expect(page.getByText('3 lots:')).toBeVisible();
  expect(await width()).toBe(70);

  await page.getByLabel('Find a lot').focus();
  await expect.poll(width).toBe(250);
});
