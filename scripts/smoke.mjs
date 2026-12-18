// Смоук-тест клиентского JS: карта, графики, фильтры рейтинга, каталог.
import { chromium } from 'playwright';

const base = 'http://localhost:4321';
const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

// --- главная ---
await page.goto(base + '/', { waitUntil: 'networkidle' });
const markers = await page.locator('.map-marker').count();
const dots = await page.locator('.map-dot').count();
console.log('map: markers=%d dots=%d', markers, dots);

// переключение метрики карты
await page.click('#map-metric button[data-metric="loss"]');
const firstFill = await page.locator('.map-marker [data-fill]').first().getAttribute('fill');
console.log('map metric switch: first marker fill=%s legend=', firstFill, await page.locator('#map-legend').innerText());

// tooltip: скроллим карту в вьюпорт и двигаем мышь к маркеру
await page.locator('.map-marker').first().scrollIntoViewIfNeeded();
const mb = await page.locator('.map-marker').first().boundingBox();
await page.mouse.move(mb.x + mb.width / 2, mb.y + mb.height / 2, { steps: 5 });
await page.waitForTimeout(300);
const tipVisible = await page.locator('#map-tooltip.on').count();
console.log('tooltip visible:', tipVisible === 1, '| text sample:', (await page.locator('#map-tooltip').innerText()).split('\n').slice(0, 3).join(' / '));

// рейтинг: фильтр + сортировка
const rowsAll = await page.locator('#rank-body tbody tr').count();
await page.click('#rank-filter button[data-filter="vpn"]');
const rowsVpn = await page.locator('#rank-body tbody tr').count();
await page.click('#rank-sort button[data-sort="ping"]');
const firstPing = await page.locator('#rank-body tbody tr').first().locator('td').nth(3).innerText();
console.log('ranking: all=%d vpn=%d first ping cell=%s', rowsAll, rowsVpn, firstPing.replace(/\s+/g, ' '));

// график отрисован?
const chartPath = await page.locator('.js-chart-svg path').count();
console.log('chart paths on /:', chartPath, '(0 ok — на главной нет графиков)');

// --- страница VPN ---
await page.goto(base + '/vpn/amnezia/', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
const seriesPath = await page.locator('.js-chart-svg path').count();
console.log('amnezia chart paths:', seriesPath);
await page.click('.js-chart-seg button[data-period="7d"]');
await page.waitForTimeout(200);
const series7 = await page.locator('.js-chart-svg path').count();
console.log('amnezia 7d chart paths:', series7);
const availBars = await page.locator('.card .flex.items-end.gap-\\[3px\\] > span').count();
console.log('availability bars:', availBars);

// --- каталог ---
await page.goto(base + '/vpn/', { waitUntil: 'networkidle' });
const cards = await page.locator('#cat-grid > a').count();
await page.fill('#cat-search', 'amnez');
await page.waitForTimeout(200);
const filtered = await page.locator('#cat-grid > a:visible').count();
console.log('catalog: cards=%d filtered(amnez)=%d', cards, filtered);
await page.fill('#cat-search', '');
await page.click('#cat-filter button[data-filter="measured"]');
await page.waitForTimeout(200);
const measured = await page.locator('#cat-grid > a:visible').count();
console.log('catalog measured filter:', measured);

// --- empty state: несмеренный сервис ---
await page.goto(base + '/vpn/hukvpn/', { waitUntil: 'networkidle' });
console.log('hukvpn empty state:', await page.locator('text=Измерений пока нет').count() === 1);

await browser.close();
console.log('\nERRORS:', errors.length ? errors : 'none');
