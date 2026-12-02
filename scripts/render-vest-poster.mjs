/**
 * Renders the still poster of the 3D vest (hero first paint and no-WebGL fallback) from the
 * running dev server: `npm run dev`, then `node scripts/render-vest-poster.mjs [url]`.
 * Writes public/images/vest/onyx-vest-poster.webp, untrimmed: the still keeps the canvas framing so
 * the swap to the live canvas does not move the vest.
 */
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const url = process.argv[2] ?? 'http://localhost:3000/en/?vest=webgl';
const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
});
await page.goto(url);
await page.waitForSelector('[data-vest-renderer="webgl"]', { timeout: 60_000 });
await page.waitForTimeout(1500);
const dataUrl = await page.evaluate(() => window.__vestCapture());
await browser.close();
const png = Buffer.from(dataUrl.split(',')[1], 'base64');
const out = 'public/images/vest/onyx-vest-poster.webp';
const info = await sharp(png)
  .resize({ width: 1100 })
  .webp({ quality: 82, alphaQuality: 90 })
  .toFile(out);
console.log(out, info.width, 'x', info.height, Math.round(info.size / 1024), 'KB');
