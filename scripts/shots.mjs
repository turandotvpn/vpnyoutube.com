import { chromium } from 'playwright';

const browser = await chromium.launch();
const shots = [
  { url: 'http://localhost:4321/', name: 'home', full: false },
  { url: 'http://localhost:4321/', name: 'home-full', full: true },
  { url: 'http://localhost:4321/vpn/', name: 'catalog', full: false },
  { url: 'http://localhost:4321/vpn/amnezia/', name: 'vpn-page', full: false },
  { url: 'http://localhost:4321/vpn/amnezia/', name: 'vpn-page-full', full: true },
  { url: 'http://localhost:4321/countries/', name: 'countries', full: false },
  { url: 'http://localhost:4321/countries/germany/', name: 'country', full: false },
  { url: 'http://localhost:4321/methodology/', name: 'methodology', full: false },
];

// Desktop
for (const s of shots) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(s.url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `/private/var/folders/zh/qkpvgpsd5lz228rmyvqwlcpr0000gn/T/opencode/shot-${s.name}-d.png`, fullPage: s.full });
  await page.close();
}

// Mobile
for (const s of [shots[0], shots[1], shots[3]]) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(s.url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `/private/var/folders/zh/qkpvgpsd5lz228rmyvqwlcpr0000gn/T/opencode/shot-${s.name}-m.png`, fullPage: s.full });
  await page.close();
}

await browser.close();
console.log('done');
