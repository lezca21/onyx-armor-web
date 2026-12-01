import { expect, test } from '@playwright/test';

test.describe('home hero', () => {
  test('on a 375×667 phone the NIJ headline and the main action show without scrolling', async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 375, height: 667 } });
    const page = await context.newPage();
    await page.goto('/en/');
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toContainText('NIJ');
    const quote = page.getByRole('region', { name: /NIJ-certified/ }).getByRole('link', {
      name: 'Request a quote',
    });
    await expect(heading).toBeInViewport();
    await expect(quote).toBeInViewport();
    await context.close();
  });

  test('the hero photo is the high-priority LCP candidate', async ({ page }) => {
    await page.goto('/en/');
    const photo = page.getByRole('img', { name: /Police officer in uniform/ });
    await expect(photo).toHaveAttribute('fetchpriority', 'high');
    await expect(photo).not.toHaveAttribute('loading', 'lazy');
  });

  test('the flashlight follows the device: CSS by override, static under reduced motion', async ({
    page,
  }) => {
    await page.goto('/en/?spotlight=css&motion=full');
    await expect(page.locator('[data-spotlight]')).toHaveAttribute('data-spotlight', 'css');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/');
    await expect(page.locator('[data-spotlight]')).toHaveAttribute('data-spotlight', 'none');
  });

  test('three.js is not part of the initial load', async ({ page }) => {
    await page.goto('/en/?spotlight=webgl&motion=full');
    await page.waitForLoadState('networkidle');
    expect(await page.evaluate(() => typeof (window as { __THREE__?: unknown }).__THREE__)).toBe(
      'undefined',
    );
  });
});
