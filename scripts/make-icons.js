/**
 * Regenerates the app icons, splash image and favicon in ./assets from the
 * logo and colours in src/config/brand.ts. Run after rebranding:
 *
 *   npx playwright install chromium   (once, if Playwright is not installed)
 *   npm run icons
 *
 * If you have a designed logo as PNG files instead, skip this and replace the
 * files in ./assets by hand (sizes are listed in the README).
 */
const fs = require('node:fs');
const path = require('node:path');
const { loadModuleSync } = require('@expo/require-utils');

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('This script needs Playwright. Run: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}

const root = path.join(__dirname, '..');
const { brand } = loadModuleSync(path.join(root, 'src/config/brand.ts'));
const c = brand.colors;

/** Each file: canvas size, background (or transparent), logo colours and how much of the canvas the logo fills */
const files = [
  { name: 'icon.png', size: 1024, background: c.primary, mark: c.primary, accent: c.accentOnPrimary, scale: 0.8 },
  { name: 'android-icon-foreground.png', size: 1024, background: null, mark: c.primary, accent: c.accentOnPrimary, scale: 0.6 },
  { name: 'android-icon-monochrome.png', size: 1024, background: null, mark: 'none', accent: '#FFFFFF', scale: 0.6 },
  { name: 'splash-icon.png', size: 512, background: null, mark: c.primary, accent: c.accentOnPrimary, scale: 1 },
  { name: 'favicon.png', size: 48, background: null, mark: c.primary, accent: c.accentOnPrimary, scale: 1 },
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const f of files) {
    const logo = brand.logoSvg(f.mark, f.accent);
    const inner = Math.round(f.size * f.scale);
    await page.setViewportSize({ width: f.size, height: f.size });
    await page.setContent(
      `<html><body style="margin:0;width:${f.size}px;height:${f.size}px;display:flex;align-items:center;justify-content:center;background:${f.background ?? 'transparent'}">` +
        `<div style="width:${inner}px;height:${inner}px">${logo.replace('<svg ', `<svg width="${inner}" height="${inner}" `)}</div></body></html>`,
    );
    await page.screenshot({ path: path.join(root, 'assets', f.name), omitBackground: !f.background });
    console.log('wrote assets/' + f.name);
  }
  await browser.close();
})();
