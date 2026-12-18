import type { DemoLocation, DemoServiceMetrics, Quality } from './types';
import { locations, countries, LocationDef } from './locations';
import { demoMeasuredSlugs, serviceBySlug, services } from './providers';
import { isDemo } from './config';

/**
 * === ГЕНЕРАТОР ТЕСТОВЫХ ИЗМЕРЕНИЙ ===
 *
 * Реальных измерений НЕТ. Все числа — детерминированно сгенерированные значения
 * (seeded PRNG), чтобы показать интерфейс в работе. В режиме 'demo' измеряется
 * компактный набор (12 сервисов), в 'full' — весь каталог на всех локациях.
 * Все данные привязаны к якорю времени сборки: «последнее измерение» всегда
 * свежее на момент деплоя.
 *
 * Структура повторяет будущую схему реальных агентов: измерение привязано
 * к probe-узлу, провайдеру и локации, поэтому при подключении реальных
 * измерительных агентов интерфейс менять не придётся.
 */

/** Якорь времени: фиксируется один раз на сборку, округление до 10 минут. */
export const NOW = Math.floor(Date.now() / 600e3) * 600e3;

/** Красивое время по МСК: 'HH:MM'. */
export function mskTime(ts: number): string {
  const d = new Date(ts + 3 * 3600e3); // UTC+3 без зависимости от TZ машины сборки
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}
/** Дата по МСК: 'DD.MM.YYYY'. */
export function mskDate(ts: number): string {
  const d = new Date(ts + 3 * 3600e3);
  return `${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${d.getUTCFullYear()}`;
}

export const LAST_MEASURED = {
  time: mskTime(NOW),
  date: mskDate(NOW),
  ts: NOW,
};

// ---------- seeded PRNG (mulberry32) ----------
function hashCode(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: string) {
  let a = hashCode(seed);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- качество: пороги ----------
export function pingQuality(ms: number | null): Quality {
  if (ms == null) return 'none';
  if (ms < 60) return 'good';
  if (ms < 100) return 'warn';
  if (ms < 160) return 'poor';
  return 'down';
}
export function jitterQuality(ms: number | null): Quality {
  if (ms == null) return 'none';
  if (ms < 5) return 'good';
  if (ms < 10) return 'warn';
  if (ms < 20) return 'poor';
  return 'down';
}
export function lossQuality(pct: number | null): Quality {
  if (pct == null) return 'none';
  if (pct < 0.5) return 'good';
  if (pct < 2) return 'warn';
  if (pct < 5) return 'poor';
  return 'down';
}
export function speedQuality(mbps: number | null): Quality {
  if (mbps == null) return 'none';
  if (mbps >= 50) return 'good';
  if (mbps >= 25) return 'warn';
  if (mbps >= 10) return 'poor';
  return 'down';
}
export function availabilityQuality(pct: number | null): Quality {
  if (pct == null) return 'none';
  if (pct >= 98) return 'good';
  if (pct >= 90) return 'warn';
  if (pct >= 75) return 'poor';
  return 'down';
}

export const qualityLabel: Record<Quality, string> = {
  good: 'Хорошее соединение',
  warn: 'Удовлетворительное',
  poor: 'Плохое соединение',
  down: 'Соединение недоступно',
  none: 'Нет данных',
};

// ---------- покрытие измерениями ----------
/** Сервисы с измерениями: в demo — подмножество, в full — весь каталог. */
export const measuredSlugs: string[] = isDemo
  ? demoMeasuredSlugs
  : services.map((s) => s.slug);

/** Провайдеры, «измеренные» на конкретной локации. */
const PROVIDERS_PER_LOCATION: Record<string, string[]> = {};
for (const loc of locations) {
  if (isDemo) {
    // 3–7 демо-провайдеров на локацию, детерминированно
    const r = rng('cov:' + loc.id);
    const shuffled = [...demoMeasuredSlugs].sort(() => r() - 0.5);
    const n = 3 + Math.floor(r() * 5);
    PROVIDERS_PER_LOCATION[loc.id] = shuffled.slice(0, n);
  } else {
    PROVIDERS_PER_LOCATION[loc.id] = [...measuredSlugs];
  }
}

function providerBias(slug: string): { ping: number; jitter: number; loss: number; speed: number; avail: number } {
  const r = rng('bias:' + slug);
  return {
    ping: 0.82 + r() * 0.5,     // 0.82–1.32
    jitter: 0.7 + r() * 0.9,
    loss: 0.6 + r() * 1.4,
    speed: 0.6 + r() * 0.8,
    avail: 0.9 + r() * 0.1,
  };
}

const biasCache: Record<string, ReturnType<typeof providerBias>> = {};
function bias(slug: string) {
  return (biasCache[slug] ??= providerBias(slug));
}

function round1(x: number) {
  return Math.round(x * 10) / 10;
}

/** Локации с деградацией — чтобы карта и статусы показывали весь спектр (warn/poor/down). */
const DEGRADED: Record<string, { ping: number; loss: number; avail: number }> = {
  'md-kiv': { ping: 1.25, loss: 2.2, avail: 88 },  // warn
  'tr-ist': { ping: 1.3, loss: 2.6, avail: 84 },   // poor
  'us-lax': { ping: 1.35, loss: 3.5, avail: 72 },  // down
};

/** Агрегат по локации (сводка регионального узла). */
export function demoLocation(loc: LocationDef): DemoLocation {
  const country = countries.find((c) => c.slug === loc.countrySlug)!;
  const r = rng('loc:' + loc.id);
  const deg = DEGRADED[loc.id];
  return {
    slug: loc.id,
    country: country.name,
    countrySlug: country.slug,
    countryEn: country.nameEn,
    city: loc.city,
    cityEn: loc.cityEn,
    flag: country.flag,
    lat: loc.lat,
    lon: loc.lon,
    ping: Math.round(loc.basePing * (deg?.ping ?? 1) * (0.92 + r() * 0.16)),
    jitter: round1(loc.baseJitter * (0.8 + r() * 0.4) * (deg ? 1.6 : 1)),
    loss: round1(deg ? deg.loss * (0.9 + r() * 0.2) : Math.min(4.5, loc.baseLoss * (0.7 + r() * 0.6))),
    speed: Math.round(loc.baseSpeed * (0.9 + r() * 0.2) * (deg ? 0.55 : 1)),
    availability: round1(deg ? deg.avail + r() * 3 : Math.min(100, 93 + r() * 6.8)),
    probe: loc.probe,
  };
}

export const demoLocations: DemoLocation[] = locations.map(demoLocation);

// ---------- демо-измерения по провайдерам (рейтинг, страницы VPN) ----------
/** Локации, на которых «измерялся» провайдер (демо). */
export function demoProviderLocations(slug: string): string[] {
  return locations.filter((l) => PROVIDERS_PER_LOCATION[l.id].includes(slug)).map((l) => l.id);
}

export function demoServiceMetrics(slug: string): DemoServiceMetrics[] {
  return demoProviderLocations(slug).map((locId) => {
    const loc = locations.find((l) => l.id === locId)!;
    const b = bias(slug);
    const r = rng(`m:${slug}:${locId}`);
    const ping = Math.round(loc.basePing * (degLoc(loc.id)?.ping ?? 1) * b.ping * (0.94 + r() * 0.12));
    const jitter = round1(Math.max(1, loc.baseJitter * b.jitter * (0.85 + r() * 0.3)));
    const loss = round1(Math.max(0, loc.baseLoss * b.loss * (0.7 + r() * 0.6)));
    const speed = Math.round(Math.max(5, loc.baseSpeed * b.speed * (0.9 + r() * 0.2) * (degLoc(loc.id) ? 0.7 : 1)));
    const availability = round1(Math.min(100, Math.max(55, 100 - (1 - b.avail) * 100 * (0.8 + r() * 0.4) - (degLoc(loc.id)?.loss ?? 0) * 2)));
    const score = compositeScore(ping, jitter, loss, availability, speed);
    // таймстамп: разброс 2–55 минут назад от якоря сборки (МСК)
    const agoMin = 2 + Math.floor(r() * 53);
    return { slug, locationSlug: locId, ping, jitter, loss, speed, availability, score, measuredAt: mskStamp(NOW - agoMin * 60e3) };
  });
}

function degLoc(locId: string) {
  return DEGRADED[locId];
}

/** 'YYYY-MM-DDTHH:MM' по МСК (для отображения и сортировки). */
function mskStamp(ts: number): string {
  return `${mskDate(ts).split('.').reverse().join('-')}T${mskTime(ts)}`;
}

/** Итоговый сводный метрики провайдера — среднее по демо-локациям. */
export function demoServiceSummary(slug: string): DemoServiceMetrics {
  const rows = demoServiceMetrics(slug);
  const avg = (f: (m: DemoServiceMetrics) => number) => rows.reduce((s, m) => s + f(m), 0) / rows.length;
  return {
    slug,
    locationSlug: '',
    ping: Math.round(avg((m) => m.ping)),
    jitter: round1(avg((m) => m.jitter)),
    loss: round1(avg((m) => m.loss)),
    speed: Math.round(avg((m) => m.speed)),
    availability: round1(avg((m) => m.availability)),
    score: Math.round(compositeScore(avg((m) => m.ping), avg((m) => m.jitter), avg((m) => m.loss), avg((m) => m.availability), avg((m) => m.speed))),
    measuredAt: rows.reduce((a, b) => (b.measuredAt > a.measuredAt ? b : a)).measuredAt,
  };
}

/** Рейтинг: все «измеренные» провайдеры со сводными метриками. */
export function demoRanking(): (DemoServiceMetrics & { name: string; category: string; priceFrom: string; free: boolean })[] {
  return measuredSlugs
    .map((slug) => {
      const s = demoServiceSummary(slug);
      const svc = serviceBySlug[slug];
      return { ...s, name: svc.name, category: svc.category, priceFrom: svc.priceFrom, free: svc.hasFreeTier };
    })
    .sort((a, b) => b.score - a.score);
}

// ---------- композитный рейтинг ----------
export function compositeScore(ping: number, jitter: number, loss: number, availability: number, speed: number): number {
  const pingScore = Math.max(0, 1 - (ping - 30) / 170);       // 30мс → 1.0, 200мс → 0
  const jitterScore = Math.max(0, 1 - jitter / 25);
  const lossScore = Math.max(0, 1 - loss / 6);
  const availScore = Math.max(0, (availability - 70) / 30);
  const speedScore = Math.min(1, speed / 80);
  return Math.round(
    (0.3 * pingScore + 0.15 * jitterScore + 0.15 * lossScore + 0.25 * availScore + 0.15 * speedScore) * 100
  );
}

// ---------- временные ряды (графики) ----------
export interface SeriesPoint {
  t: number; // метка времени (ms epoch)
  v: number;
}

/** Ping-серия: '24h' (24 точки по часам) | '7d' (28 точек по 6ч) | '30d' (30 точек по дням). */
export function demoPingSeries(slug: string, locId: string, period: '24h' | '7d' | '30d'): SeriesPoint[] {
  const loc = locations.find((l) => l.id === locId)!;
  const base = loc.basePing * bias(slug).ping;
  const N = period === '24h' ? 24 : period === '7d' ? 28 : 30;
  const stepMs = period === '24h' ? 3600e3 : period === '7d' ? 6 * 3600e3 : 24 * 3600e3;
  const end = NOW; // якорь — момент сборки
  const r = rng(`series:${slug}:${locId}:${period}`);
  const vol = period === '24h' ? 0.09 : period === '7d' ? 0.13 : 0.18;
  const points: SeriesPoint[] = [];
  let v = base;
  for (let i = N - 1; i >= 0; i--) {
    v = base * (1 - vol / 2 + r() * vol) * (0.97 + 0.06 * Math.sin(i / 3.5));
    points.push({ t: end - i * stepMs, v: Math.round(v) });
  }
  return points;
}

/** Доступность по дням, 30 дней. */
export function demoAvailabilitySeries(slug: string, locId: string): number[] {
  const r = rng(`avail:${slug}:${locId}`);
  const b = bias(slug).avail;
  const deg = DEGRADED[locId];
  const out: number[] = [];
  for (let i = 0; i < 30; i++) {
    const drop = r() < (deg ? 0.3 : 0.12) ? (deg ? 12 + r() * 18 : 6 + r() * 18) : 0; // просадки чаще в проблемных локациях
    const floor = deg ? deg.avail - 14 : 60;
    out.push(round1(Math.max(floor, Math.min(100, 100 - (1 - b) * 60 - drop))));
  }
  return out;
}

/** Количество VPN-проб за последний час (все измерения генератора попадают в это окно). */
export const probesLastHour = measuredSlugs.length * locations.length;

// ---------- сводные метрики для главной ----------
export function demoGlobalSummary() {
  const best = demoLocations.reduce((min, l) => (l.ping < min ? l.ping : min), Infinity);
  const okLocs = demoLocations.filter((l) => availabilityQuality(l.availability) !== 'down');
  const rate = okLocs.length / demoLocations.length;
  return {
    bestPing: best,
    providersTested: measuredSlugs.length,
    locations: demoLocations.length,
    successRate: Math.round(rate * 1000) / 10,
    lastMeasured: `${LAST_MEASURED.time} МСК`,
  };
}
