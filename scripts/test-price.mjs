import { chromium } from 'playwright';

const base = 'http://localhost:4321';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

await page.goto(base + '/', { waitUntil: 'networkidle' });

const firstCol = async () => {
  const rows = page.locator('#rank-body tbody tr');
  const n = await rows.count();
  const first = await rows.first().locator('td').nth(1).innerText();
  const names = [];
  for (let i = 0; i < Math.min(n, 3); i++) names.push((await rows.nth(i).locator('td').nth(1).innerText()).split('\n')[0].trim());
  return { n, first: first.split('\n')[0].trim(), names };
};

// 1. Сортировка по умолчанию — «Цена/качество»
console.log('активная кнопка:', await page.locator('#rank-sort button.active').innerText());
console.log('default:', JSON.stringify(await firstCol()));

// 2. Сортировка «По цене» — по возрастанию цены
await page.click('#rank-sort button[data-sort="price"]');
const priceSorted = page.locator('#rank-body tbody tr');
const prices = [];
for (let i = 0; i < 5; i++) prices.push((await priceSorted.nth(i).locator('td').nth(1).innerText()).split('\n')[0].trim());
console.log('по цене, топ-5:', prices.join(' | '));

// 3. «По рейтингу» — чистые измерения
await page.click('#rank-sort button[data-sort="rank"]');
console.log('по рейтингу, топ-3:', (await firstCol()).names.join(' | '));

// 4. Фильтр «Бесплатные» + сортировка по цене
await page.click('#rank-filter button[data-filter="free"]');
await page.click('#rank-sort button[data-sort="price"]');
const freeRows = await page.locator('#rank-body tbody tr').count();
const freeFirst = (await page.locator('#rank-body tbody tr').first().locator('td').nth(1).innerText()).split('\n')[0].trim();
console.log('бесплатные:', freeRows, 'шт | первый:', freeFirst);

// 5. Фильтр «Платные» — Turandot отсутствует
await page.click('#rank-filter button[data-filter="paid"]');
const paidRows = await page.locator('#rank-body tbody tr').count();
const paidHasTurandot = (await page.locator('#rank-body tbody tr').first().locator('#rank-body')).count();
let paidContains = false;
for (let i = 0; i < paidRows; i++) {
  if ((await page.locator('#rank-body tbody tr').nth(i).innerText()).includes('Turandot')) paidContains = true;
}
console.log('платные:', paidRows, 'шт | Turandot в списке:', paidContains);

// 6. Фильтр VPN + цена/качество
await page.click('#rank-filter button[data-filter="vpn"]');
await page.click('#rank-sort button[data-sort="value"]');
const vpnFirst = (await page.locator('#rank-body tbody tr').first().locator('td').nth(1).innerText()).split('\n')[0].trim();
console.log('VPN + цена/качество, первый:', vpnFirst);

// 7. Мобильная версия: карточки и бейдж цена/качество
await page.setViewportSize({ width: 390, height: 844 });
await page.click('#rank-filter button[data-filter="all"]');
const mobileFirst = await page.locator('#rank-body > div:nth-child(2) a').first().innerText();
console.log('мобильная карточка №1:', mobileFirst.split('\n')[0].trim());
console.log('ошибки JS:', errors.length ? errors : 'нет');

await browser.close();
