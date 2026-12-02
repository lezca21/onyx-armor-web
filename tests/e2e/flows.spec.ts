import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';

/** Counts clicks so the benchmark goal ("quote in 3 clicks or fewer") is enforced in CI. */
function clickCounter() {
  let clicks = 0;
  return {
    click: async (locator: Locator) => {
      clicks += 1;
      await locator.click();
    },
    get count() {
      return clicks;
    },
  };
}

test.describe('core journey', () => {
  test('home → catalog → added to quote in ≤ 3 clicks', async ({ page, isMobile }) => {
    const counter = clickCounter();
    await page.goto('/en/');

    if (isMobile) {
      await counter.click(page.getByRole('button', { name: 'Menu' }));
      await counter.click(page.getByRole('dialog').getByRole('link', { name: /Concealable/ }));
      await expect(page.getByRole('heading', { level: 1, name: 'Concealable' })).toBeVisible();
    } else {
      // Products opens the full catalog: no category has to be chosen first.
      await counter.click(
        page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Products' }),
      );
      await expect(page.getByRole('heading', { level: 1, name: /Every Onyx/ })).toBeVisible();
    }

    const apollo = page
      .getByRole('listitem')
      .filter({ has: page.getByRole('link', { name: 'Apollo', exact: true }) })
      .first();
    await counter.click(apollo.getByRole('button', { name: 'Add to quote' }));
    await expect(apollo.getByRole('status')).toHaveText('Added to your quote list');
    expect(counter.count).toBeLessThanOrEqual(3);

    await page.goto('/en/quote/');
    await expect(page.getByText('Apollo', { exact: true })).toBeVisible();
  });

  test('the catalog filters by category and keeps it in the URL', async ({ page }) => {
    await page.goto('/en/products/');
    const status = page.getByRole('status').filter({ hasText: /shown/ });
    await expect(status).toHaveText('14 products shown');
    await page.getByRole('button', { name: /Ballistic panels/ }).click();
    await expect(page).toHaveURL(/category=panels/);
    await expect(status).toHaveText('7 products shown');
    await page.reload();
    await expect(page.getByRole('button', { name: /Ballistic panels/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('the red contact button opens the contact panel; the map loads only on request', async ({
    page,
  }) => {
    await page.goto('/en/about/');
    await page.getByRole('banner').getByRole('button', { name: 'Contact us' }).click();
    const panel = page.getByRole('dialog', { name: 'Talk to Onyx in Miami.' });
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('link', { name: /\(800\) 553-4473/ })).toHaveAttribute(
      'href',
      'tel:+18005534473',
    );
    await expect(panel.locator('iframe')).toHaveCount(0);
    await panel.getByRole('button', { name: 'Send message' }).click();
    await expect(panel.getByText('Enter a valid email address.')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
  });

  test('the quote list survives a reload and the demo form sends nothing', async ({ page }) => {
    await page.goto('/en/products/patrol/');
    // The first one is the main action next to the product name.
    await page.getByRole('button', { name: 'Add to quote' }).first().click();
    await page.goto('/en/quote/');
    await page.reload();
    await expect(page.getByText('Patrol', { exact: true })).toBeVisible();

    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.getByRole('textbox', { name: /^Full name/ }).fill('Test Officer');
    await page.getByRole('textbox', { name: /^Agency/ }).fill('Test County Sheriff');
    await page.getByRole('textbox', { name: /^State or country/ }).fill('Florida');
    await page.getByRole('textbox', { name: /^Work email/ }).fill('officer@example.gov');
    await page
      .getByRole('combobox', { name: /How will you purchase/ })
      .selectOption('purchase-order');
    await page.getByRole('button', { name: 'Send request (demo)' }).click();
    await expect(page.getByRole('status').first()).toContainText('nothing was sent');
    await expect(page.getByRole('button', { name: 'Download summary' })).toBeVisible();
    expect(requests.filter((u) => !u.startsWith('http://localhost'))).toEqual([]);
  });

  test('the panel finder filters by level and fit and keeps it in the URL', async ({ page }) => {
    await page.goto('/en/patrol/');
    const finder = page.getByRole('region', { name: /NIJ-listed panel/ });
    await finder.getByRole('button', { name: /^IIIA/ }).click();
    await finder.getByRole('button', { name: /^Female-specific/ }).click();
    await expect(page).toHaveURL(/level=IIIA&fit=female/);
    // The first status is the result count (each Add to quote button has its own).
    await expect(finder.getByRole('status').first()).toHaveText('1 panel');
    await expect(finder.getByRole('link', { name: 'PRO-AIR IIIA Female' })).toBeVisible();
  });

  test('site search finds a model and opens it', async ({ page }) => {
    await page.goto('/en/');
    await page.getByRole('button', { name: 'Search' }).click();
    await page.getByRole('searchbox', { name: 'Search the site' }).fill('apollo');
    await page.getByRole('searchbox', { name: 'Search the site' }).press('Enter');
    await page.waitForURL('**/en/products/apollo/');
  });

  test('panel pages show their verified NIJ listing', async ({ page }) => {
    await page.goto('/en/products/pro-air-iiia/');
    const badge = page.getByRole('link', { name: /PL-IIIA-01/ }).first();
    await expect(badge).toContainText('IIIA · NIJ 0101.06');
    await expect(badge).toHaveAttribute('href', 'https://cjttec.org/cpl-ballistic-armor-06/');
  });

  test('profession, product and quote pages have no WCAG 2.1 AA violations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const url of [
      '/en/patrol/',
      '/en/products/apollo/',
      '/en/quote/',
      '/en/contact/',
      '/en/products/',
      '/en/nij/',
      '/en/about/',
      '/en/agencies/',
      '/en/support/',
      '/en/privacy/',
      '/en/accessibility/',
      '/en/terms/',
      '/en/warranty/',
    ]) {
      await page.goto(url);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(results.violations, url).toEqual([]);
    }
  });
});

test('every internal link resolves to a real page', async ({ page }) => {
  test.setTimeout(120_000);
  const seen = new Set<string>();
  const queue = ['/en/'];
  while (queue.length > 0) {
    const path = queue.shift() as string;
    if (seen.has(path)) continue;
    seen.add(path);
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.getByRole('heading', { name: 'Page not found' }), path).toHaveCount(0);
    const hrefs = await page
      .locator('a[href^="/"]')
      .evaluateAll((links) =>
        links.map((a) => (a as HTMLAnchorElement).getAttribute('href') as string),
      );
    for (const href of hrefs) {
      const clean = href.split('#')[0] as string;
      if (/\.(pdf|svg|png|jpe?g|webp|mp4)$/.test(clean)) continue;
      if (!seen.has(clean)) queue.push(clean);
    }
  }
  expect(seen.size).toBeGreaterThan(5);
});

test.describe('warranty', () => {
  test('without motion every part label is listed and the demo registration validates', async ({
    page,
  }) => {
    await page.goto('/en/warranty/?motion=reduce');
    const assembly = page.getByRole('region', { name: 'Built part by part.' });
    await expect(assembly.getByText('Back ballistic panel')).toBeVisible();
    await expect(assembly.getByText(/PRO-AIR IIIA: Level IIIA · NIJ 0101.06/)).toBeVisible();
    await expect(page.getByText('60', { exact: true }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Register vest' }).click();
    await expect(page.getByText('Enter a 5-digit ZIP code.')).toBeVisible();
  });
});
