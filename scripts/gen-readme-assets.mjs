#!/usr/bin/env node
// Генератор SVG-ассетов для README: баннер, график протоколов, диаграмма локаций.
// Все числа берутся из src/data/*, поэтому графика не расходится с сайтом.
// Запуск: node scripts/gen-readme-assets.mjs
import { build } from 'esbuild';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs');

const COLORS = {
  bg: '#0a0b10',
  surface: '#101219',
  surface2: '#161926',
  line: '#22263a',
  txt: '#e9ebf4',
  muted: '#98a0b8',
  dim: '#5c6478',
  red: '#ff0033',
  good: '#00dd80',
  warn: '#ffb020',
  cyan: '#38bdf8',
};
const SANS = "Manrope, 'Segoe UI', system-ui, -apple-system, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace";

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = (n) => String(n).replace('.', ',');

/** Собирает данные из TS-модулей через esbuild (Node не умеет import .ts напрямую). */
async function loadData() {
  const entry = `
    export { services } from './src/data/providers';
    export { countries, locations } from './src/data/locations';
    export { protocols, familyLabels } from './src/data/protocols';
    export { googleServices } from './src/data/google-services';
  `;
  const result = await build({
    stdin: { contents: entry, resolveDir: ROOT, loader: 'ts', sourcefile: 'readme-entry.ts' },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    logLevel: 'silent',
    absWorkingDir: ROOT,
  });
  const tmpFile = path.join(tmpdir(), `vpnyoutube-readme-${process.pid}-${Date.now()}.mjs`);
  await writeFile(tmpFile, result.outputFiles[0].text);
  try {
    return await import(pathToFileURL(tmpFile).href);
  } finally {
    await unlink(tmpFile);
  }
}

function defs(extra = '') {
  return `
  <defs>
    <linearGradient id="card" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${COLORS.surface2}"/>
      <stop offset="1" stop-color="${COLORS.surface}"/>
    </linearGradient>
    <linearGradient id="rule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${COLORS.red}"/>
      <stop offset="1" stop-color="${COLORS.cyan}"/>
    </linearGradient>
    ${extra}
  </defs>`;
}

/** Баннер: точечная карта мира (из src/data/world-dots.json) + название и счётчики. */
function heroSvg({ dots, stats }) {
  const k = 1.62;
  const ox = 470;
  const oy = -80;
  const points = dots.dots
    .map(([x, y], i) => {
      const px = ox + x * k;
      const py = oy + y * k;
      if (px > 1440 || py > 430 || px < 620) return '';
      // Редкие яркие точки создают ощущение сети, но не претендуют на «данные».
      const accent = i % 97 === 0 ? COLORS.red : i % 41 === 0 ? COLORS.cyan : COLORS.line;
      const opacity = accent === COLORS.line ? 0.9 : 0.8;
      return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="1.45" fill="${accent}" fill-opacity="${opacity}"/>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 420" width="1440" height="420" role="img">
  <title>VPNYouTube.com — независимый мониторинг доступности YouTube через VPN</title>
  <desc>Баннер проекта: точечная карта мира, название и ключевые числа каталога.</desc>
${defs(`
    <radialGradient id="glowCyan" cx="0.82" cy="0.1" r="0.6">
      <stop offset="0" stop-color="${COLORS.cyan}" stop-opacity="0.16"/>
      <stop offset="1" stop-color="${COLORS.cyan}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowRed" cx="0.1" cy="0.05" r="0.55">
      <stop offset="0" stop-color="${COLORS.red}" stop-opacity="0.18"/>
      <stop offset="1" stop-color="${COLORS.red}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="mapFade" x1="620" y1="0" x2="920" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#000"/>
      <stop offset="1" stop-color="#fff"/>
    </linearGradient>
    <mask id="mapMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="420">
      <rect x="0" y="0" width="1440" height="420" fill="url(#mapFade)"/>
    </mask>`)}
  <rect width="1440" height="420" fill="${COLORS.bg}" rx="18"/>
  <rect width="1440" height="420" fill="url(#glowCyan)" rx="18"/>
  <rect width="1440" height="420" fill="url(#glowRed)" rx="18"/>

  <g mask="url(#mapMask)" opacity="0.55">${points}</g>

  <rect x="80" y="86" width="10" height="10" rx="2" fill="${COLORS.red}"/>
  <text x="102" y="96" font-family="${MONO}" font-size="12.5" letter-spacing="2.6" fill="${COLORS.cyan}">НЕЗАВИСИМЫЙ МОНИТОРИНГ</text>

  <text x="80" y="186" font-family="${SANS}" font-size="62" font-weight="800" fill="${COLORS.txt}">VPNYouTube<tspan fill="${COLORS.red}">.com</tspan></text>

  <text x="82" y="232" font-family="${SANS}" font-size="18.5" fill="${COLORS.muted}">Доступность YouTube через VPN и прокси —</text>
  <text x="82" y="260" font-family="${SANS}" font-size="18.5" fill="${COLORS.muted}">в цифрах, а не в рекламе вендоров.</text>

  <rect x="80" y="304" width="580" height="2" rx="1" fill="url(#rule)" opacity="0.9"/>

  <text x="80" y="344" font-family="${MONO}" font-size="13.5" letter-spacing="1.1" fill="${COLORS.muted}">${esc(stats)}</text>
  <text x="80" y="380" font-family="${MONO}" font-size="12" letter-spacing="1.1" fill="${COLORS.dim}">STATIC · ASTRO 5 · БЕЗ КЛИЕНТСКИХ ФРЕЙМВОРКОВ</text>
</svg>`;
}

/** Русское склонение: 1 протокол, 2 протокола, 7 протоколов. */
function protocolsWord(n) {
  const tail = n % 100;
  if (tail >= 11 && tail <= 14) return 'протоколов';
  switch (n % 10) {
    case 1:
      return 'протокол';
    case 2:
    case 3:
    case 4:
      return 'протокола';
    default:
      return 'протоколов';
  }
}

/** Карточка 880×580 с заголовком и подзаголовком. */
function cardFrame({ title, subtitle, height = 580 }) {
  return {
    open: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 ${height}" width="880" height="${height}" role="img">
  <title>${esc(title)}</title>
  <desc>${esc(subtitle)}</desc>
${defs()}
  <rect width="880" height="${height}" rx="16" fill="url(#card)"/>
  <rect x="0.75" y="0.75" width="878.5" height="${height - 1.5}" rx="15.5" fill="none" stroke="${COLORS.line}" stroke-width="1.5"/>
  <text x="40" y="66" font-family="${SANS}" font-size="32" font-weight="800" fill="${COLORS.txt}">${esc(title)}</text>
  <text x="40" y="96" font-family="${SANS}" font-size="14.5" fill="${COLORS.muted}">${esc(subtitle)}</text>`,
    close: '</svg>',
  };
}

/** Горизонтальные парные бары: средняя скорость и маскировка по семействам. */
function protocolsSvg(rows) {
  const H = 600;
  const x0 = 278;
  const x1 = 780;
  const barLen = x1 - x0;
  const top = 190;
  const rowH = 56;
  const card = cardFrame({
    title: 'Скорость против маскировки',
    subtitle: 'Средние экспертные оценки по семействам · шкала 1–5',
    height: H,
  });

  const legend = `
  <g font-family="${SANS}" font-size="13" fill="${COLORS.muted}">
    <rect x="40" y="128" width="12" height="12" rx="3" fill="${COLORS.cyan}"/>
    <text x="60" y="138">скорость</text>
    <rect x="140" y="128" width="12" height="12" rx="3" fill="${COLORS.warn}"/>
    <text x="160" y="138">маскировка от DPI</text>
    <text x="330" y="138" font-family="${MONO}" font-size="12" fill="${COLORS.dim}">← хуже</text>
    <text x="820" y="138" text-anchor="end" font-family="${MONO}" font-size="12" fill="${COLORS.dim}">лучше →</text>
  </g>`;

  const grid = [1, 2, 3, 4, 5]
    .map((v) => {
      const x = x0 + ((v - 1) / 4) * barLen;
      return `<line x1="${x}" y1="${top - 12}" x2="${x}" y2="${top + rowH * rows.length}" stroke="${COLORS.line}" stroke-opacity="0.7"/>
      <text x="${x}" y="${top + rowH * rows.length + 22}" text-anchor="middle" font-family="${MONO}" font-size="11.5" fill="${COLORS.dim}">${v}</text>`;
    })
    .join('');

  const rowsSvg = rows
    .map((r, i) => {
      const y = top + i * rowH;
      const wSpeed = (r.speed / 5) * barLen;
      const wStealth = (r.stealth / 5) * barLen;
      return `
  <g>
    <text x="${x0 - 18}" y="${y + 24}" text-anchor="end" font-family="${SANS}" font-size="14" font-weight="600" fill="${COLORS.txt}">${esc(r.label)}</text>
    <text x="${x0 - 18}" y="${y + 42}" text-anchor="end" font-family="${MONO}" font-size="11.5" fill="${COLORS.dim}">${r.count} ${protocolsWord(r.count)}</text>
    <rect x="${x0}" y="${y + 8}" width="${wSpeed}" height="14" rx="4" fill="${COLORS.cyan}" fill-opacity="0.9"/>
    <rect x="${x0}" y="${y + 30}" width="${wStealth}" height="14" rx="4" fill="${COLORS.warn}" fill-opacity="0.9"/>
    <text x="${x0 + wSpeed + 10}" y="${y + 20}" font-family="${MONO}" font-size="11.5" fill="${COLORS.muted}">${fmt(r.speed)}</text>
    <text x="${x0 + wStealth + 10}" y="${y + 42}" font-family="${MONO}" font-size="11.5" fill="${COLORS.muted}">${fmt(r.stealth)}</text>
  </g>`;
    })
    .join('');

  return `${card.open}
${legend}
${grid}
${rowsSvg}
  <text x="40" y="${H - 24}" font-family="${MONO}" font-size="11" fill="${COLORS.dim}">Относительные шкалы из src/data/protocols.ts — это не сетевые измерения.</text>
${card.close}`;
}

/** Пончик: распределение 40 локаций по типу зонда. */
function coverageSvg({ items, total, services, locations }) {
  const H = 600;
  const cx = 300;
  const cy = 330;
  const rOuter = 150;
  const rInner = 96;
  const card = cardFrame({
    title: 'Где стоят узлы',
    subtitle: `${total} локаций мониторинга · синтетическая сетка`,
    height: H,
  });

  let angle = -90;
  const gap = 2;
  const arcs = items
    .map((it) => {
      const sweep = (it.n / total) * 360;
      const a1 = angle + gap / 2;
      const a2 = angle + sweep - gap / 2;
      angle += sweep;
      const large = a2 - a1 > 180 ? 1 : 0;
      const p = (r, deg) => {
        const rad = (deg * Math.PI) / 180;
        return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
      };
      const [x1, y1] = p(rOuter, a1);
      const [x2, y2] = p(rOuter, a2);
      const [x3, y3] = p(rInner, a2);
      const [x4, y4] = p(rInner, a1);
      return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L${x3.toFixed(1)} ${y3.toFixed(1)} A${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z" fill="${it.color}" fill-opacity="0.92"/>`;
    })
    .join('');

  const legend = items
    .map((it, i) => {
      const y = 250 + i * 82;
      const pct = fmt(Math.round((it.n / total) * 1000) / 10);
      return `
  <g>
    <rect x="540" y="${y}" width="14" height="14" rx="4" fill="${it.color}"/>
    <text x="566" y="${y + 12}" font-family="${SANS}" font-size="15.5" font-weight="600" fill="${COLORS.txt}">${esc(it.label)}</text>
    <text x="820" y="${y + 13}" text-anchor="end" font-family="${MONO}" font-size="26" font-weight="700" fill="${COLORS.txt}">${it.n}</text>
    <text x="566" y="${y + 33}" font-family="${MONO}" font-size="12" fill="${COLORS.dim}">${pct}% от ${total} локаций</text>
  </g>`;
    })
    .join('');

  return `${card.open}
  <circle cx="${cx}" cy="${cy}" r="${rOuter + 14}" fill="none" stroke="${COLORS.line}" stroke-opacity="0.7"/>
  ${arcs}
  <text x="${cx}" y="${cy - 6}" text-anchor="middle" font-family="${SANS}" font-size="46" font-weight="800" fill="${COLORS.txt}">${total}</text>
  <text x="${cx}" y="${cy + 22}" text-anchor="middle" font-family="${MONO}" font-size="12" letter-spacing="2" fill="${COLORS.muted}">ЛОКАЦИЙ</text>
${legend}
  <text x="40" y="${H - 48}" font-family="${MONO}" font-size="11.5" fill="${COLORS.dim}">full-режим: ${services} сервисов × ${locations} локаций = ${services * locations} демо-проб на сборку.</text>
  <text x="40" y="${H - 26}" font-family="${MONO}" font-size="11.5" fill="${COLORS.warn}" fill-opacity="0.85">Числа синтетические: реальных probing-агентов пока нет.</text>
${card.close}`;
}

const FAMILY_SHORT = {
  classic: 'Классические VPN',
  proxy: 'Прокси',
  modern: 'Современные',
  obfuscation: 'Обфускация',
  enterprise: 'Корпоративные',
  aux: 'Служебные',
};

async function main() {
  const { services, countries, locations, protocols, googleServices } = await loadData();
  const dots = JSON.parse(await readFile(path.join(ROOT, 'src/data/world-dots.json'), 'utf8'));
  await mkdir(DOCS, { recursive: true });

  const urls = services.length + countries.length + 6; // страницы сервисов, стран, разделы и главная
  const hero = heroSvg({
    dots,
    stats: `${services.length} сервисов · ${locations.length} локаций · ${protocols.length} протоколов · ${urls} страниц`,
  });

  const ip = (loc) => loc.probe;
  const probeItems = [
    { key: 'vpn', label: 'VPN-узлы', color: COLORS.cyan },
    { key: 'regional', label: 'Региональные', color: COLORS.warn },
    { key: 'community', label: 'Community', color: COLORS.good },
  ].map((it) => ({ ...it, n: locations.filter((l) => ip(l) === it.key).length }));

  const families = Object.keys(FAMILY_SHORT);
  const protoRows = families
    .map((f) => {
      const ps = protocols.filter((p) => p.family === f);
      const avg = (k) => ps.reduce((n, p) => n + p[k], 0) / ps.length;
      return {
        label: FAMILY_SHORT[f],
        count: ps.length,
        speed: Math.round(avg('speed') * 100) / 100,
        stealth: Math.round(avg('stealth') * 100) / 100,
      };
    })
    .sort((a, b) => b.stealth - a.stealth);

  await writeFile(path.join(DOCS, 'hero.svg'), hero);
  await writeFile(path.join(DOCS, 'chart-protocols.svg'), protocolsSvg(protoRows));
  await writeFile(
    path.join(DOCS, 'chart-coverage.svg'),
    coverageSvg({ items: probeItems, total: locations.length, services: services.length, locations: locations.length }),
  );

  console.log('docs/hero.svg, docs/chart-protocols.svg, docs/chart-coverage.svg');
  console.log(`URL: ${urls}, HTML: ${urls + 1}, пробы full: ${services.length * locations.length}, Google: ${googleServices.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
