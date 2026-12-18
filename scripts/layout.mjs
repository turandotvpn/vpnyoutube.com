import { chromium } from 'playwright';

const browser = await chromium.launch();
for (const w of [1440, 768, 390, 360]) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 } });
  await page.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
  const report = await page.evaluate(() => {
    const de = document.documentElement;
    const over = Array.from(document.querySelectorAll('body *')).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && (r.right > innerWidth + 2 || r.left < -2) && getComputedStyle(el).overflowX !== 'auto' && getComputedStyle(el).overflowX !== 'scroll';
    });
    return {
      scrollWidth: de.scrollWidth, innerWidth: innerWidth,
      h1: document.querySelector('h1')?.textContent?.trim().slice(0, 60),
      tableDisplay: getComputedStyle(document.querySelector('#rank-body table')).display,
      mapW: Math.round(document.querySelector('#world-map').getBoundingClientRect().width),
      overCount: over.length,
      overSample: over.slice(0, 4).map((e) => e.tagName + '.' + String(e.className).slice(0, 40)),
    };
  });
  console.log(w, JSON.stringify(report));
  await page.close();
}
await browser.close();
