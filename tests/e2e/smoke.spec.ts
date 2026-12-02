import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('smoke', () => {
  test('the root redirects to the English home', async ({ page }) => {
    await page.goto('/');
    await page.waitForURL('**/en/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('home renders, is not indexable and logs no errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/en/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    expect(errors).toEqual([]);
  });

  test('Spanish is not published yet', async ({ page }) => {
    const response = await page.goto('/es/');
    expect(response?.status()).toBe(404);
  });

  test('unknown paths show the 404 page with a way home', async ({ page }) => {
    await page.goto('/en/does-not-exist/');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute(
      'href',
      '/en/',
    );
  });

  test('dev-only review pages do not ship in the export', async ({ page }) => {
    await page.goto('/dev/assets/');
    await expect(page.getByRole('heading', { name: 'Imported assets' })).toHaveCount(0);
  });

  test('home has no WCAG 2.1 AA violations', async ({ page }) => {
    // Scan the settled page: mid-animation opacity would fail contrast checks.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/');
    // Below-the-fold sections use content-visibility: auto. Scroll through once so each one has
    // rendered (as it would for a reader) and keeps its real size; skipped sections would
    // otherwise report false overlaps.
    await page.evaluate(async () => {
      for (const section of document.querySelectorAll('main section')) {
        section.scrollIntoView();
        await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 50)));
      }
      window.scrollTo(0, 0);
    });
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

test('every image on the home page loads', async ({ page }) => {
  await page.goto('/en/');
  const broken = await page.evaluate(() =>
    Array.from(document.images)
      .filter((img) => img.loading !== 'lazy' && img.complete && img.naturalWidth === 0)
      .map((img) => img.src),
  );
  expect(broken).toEqual([]);
});
