import { expect, test } from '@playwright/test';

test.describe('home sections', () => {
  test('every section of the home renders in the benchmark order', async ({ page }) => {
    await page.goto('/en/');
    const headings = page.getByRole('main').getByRole('heading', { level: 2 });
    await expect(headings).toHaveText([
      '01 / Who we are',
      'Built for the job you do.',
      'One carrier, built around you.',
      '04 / In numbers',
      'Every NIJ claim links to the official list.',
      'The most requested models.',
      'Cut, sewn and checked under one roof.',
      /^Request a quote/,
    ]);
  });

  test('each profession block links to its page', async ({ page }) => {
    await page.goto('/en/');
    const block = page.getByRole('link', { name: /Patrol.*See Patrol/ });
    await block.click();
    await page.waitForURL('**/en/patrol/');
  });

  test('the vest stage switches the photo with the color swatches', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/');
    const swatches = page.getByRole('button', { name: /^Show this color/ });
    await expect(swatches).toHaveCount(4);
    await swatches.first().scrollIntoViewIfNeeded();
    await swatches.nth(1).click();
    await expect(swatches.nth(1)).toHaveAttribute('aria-pressed', 'true');
  });

  test('the NIJ table links to the official Compliant Products List', async ({ page }) => {
    await page.goto('/en/');
    const table = page.getByRole('table');
    await expect(table.getByRole('rowheader', { name: /PRO-AIR IIIA/ }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open the CPL' })).toHaveAttribute(
      'href',
      /cjttec\.org/,
    );
  });
});
