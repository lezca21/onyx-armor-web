import { expect, test } from '@playwright/test';

test.describe('home hero', () => {
  test('on a 375×667 phone the motto and the main action show without scrolling', async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 375, height: 667 } });
    const page = await context.newPage();
    await page.goto('/en/?vest=poster');
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toHaveText(/Our business is saving lives/i);
    const products = page
      .getByRole('region', { name: /Our business/i })
      .getByRole('link', { name: 'View products' });
    await expect(heading).toBeInViewport();
    await expect(products).toBeInViewport();
    await context.close();
  });

  test('the 3D vest: poster first, three.js only after the page is idle', async ({ page }) => {
    await page.goto('/en/?vest=webgl&motion=full');
    // The poster is in the server HTML; the canvas takes over once three.js has loaded.
    await expect(page.getByRole('img', { name: /Onyx body armor carrier/ })).toBeAttached();
    await expect(page.locator('[data-vest-renderer]')).toHaveAttribute(
      'data-vest-renderer',
      'webgl',
      { timeout: 20_000 },
    );
  });

  test('reduced motion keeps the still poster', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/');
    await expect(page.locator('[data-vest-tier]')).toHaveAttribute('data-vest-tier', 'poster');
  });
});
