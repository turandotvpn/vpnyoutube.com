/**
 * Рендерер рейтинга VPN: одна логика для SSR (Astro frontmatter)
 * и для клиентского JS (фильтры/сортировка). Возвращает HTML-строку.
 */

export interface RankRow {
  slug: string;
  name: string;
  category: string;
  country: string;
  ping: number;
  jitter: number;
  loss: number;
  speed: number;
  availability: number;
  score: number;
  priceFrom: string;
  priceNorm: number | null;
  free: boolean;
  measuredAt: string;
  /** Собственный продукт сети (маркировка, не влияет на сортировку). */
  own?: boolean;
}

export type RankFilter = 'all' | 'vpn' | 'proxy' | 'free' | 'paid';
export type RankSort = 'value' | 'rank' | 'ping' | 'speed' | 'stability' | 'price';

/**
 * Оценка «цена/качество»: 75% рейтинга качества (измерения) + 25% оценки цены.
 * Цена: полностью бесплатный (0 ₽) = максимум 100, далее логарифмическое убывание
 * от месячного референса. Формула прозрачна и показывается в сноске таблицы.
 */
export function valueScore(r: RankRow): number {
  const price = r.priceNorm;
  const priceScore =
    price == null ? 50 : price === 0 ? 100 : Math.max(0, 100 - 30 * Math.log(1 + price / 50));
  return 0.75 * r.score + 0.25 * priceScore;
}

const COLORS: Record<string, string> = { good: '#00dd80', warn: '#ffb020', poor: '#ff7a1a', down: '#ff4757', none: '#3f4453' };

export function pingQ(v: number) { return v < 60 ? 'good' : v < 100 ? 'warn' : v < 160 ? 'poor' : 'down'; }
export function jitterQ(v: number) { return v < 5 ? 'good' : v < 10 ? 'warn' : v < 20 ? 'poor' : 'down'; }
export function lossQ(v: number) { return v < 0.5 ? 'good' : v < 2 ? 'warn' : v < 5 ? 'poor' : 'down'; }
export function speedQ(v: number) { return v >= 50 ? 'good' : v >= 25 ? 'warn' : v >= 10 ? 'poor' : 'down'; }
export function availQ(v: number) { return v >= 98 ? 'good' : v >= 90 ? 'warn' : v >= 75 ? 'poor' : 'down'; }

export function filterRows(rows: RankRow[], f: RankFilter): RankRow[] {
  switch (f) {
    case 'vpn': return rows.filter((r) => r.category === 'VPN');
    case 'proxy': return rows.filter((r) => r.category === 'Proxy');
    case 'free': return rows.filter((r) => r.free);
    case 'paid': return rows.filter((r) => !r.free);
    default: return rows;
  }
}

export function sortRows(rows: RankRow[], s: RankSort): RankRow[] {
  const r = [...rows];
  switch (s) {
    case 'value': return r.sort((a, b) => valueScore(b) - valueScore(a));
    case 'ping': return r.sort((a, b) => a.ping - b.ping);
    case 'speed': return r.sort((a, b) => b.speed - a.speed);
    case 'stability': return r.sort((a, b) => a.jitter + a.loss * 3 - (b.jitter + b.loss * 3));
    case 'price': return r.sort((a, b) => (a.priceNorm ?? 1e9) - (b.priceNorm ?? 1e9));
    default: return r.sort((a, b) => b.score - a.score);
  }
}

const dot = (q: string) => `<span class="conn-dot ${q}" style="width:7px;height:7px"></span>`;
const num = (q: string, v: string) => `<span class="mono" style="color:${COLORS[q]}">${v}</span>`;
const fmtAt = (iso: string) => iso.slice(11, 16);

export function renderRanking(rows: RankRow[]): string {
  if (!rows.length) {
    return `<div class="p-8 text-center text-muted text-sm">
      <p class="mb-1">Измерений по выбранному фильтру нет</p>
      <p class="text-xs text-dim">Реальные измерения появятся после подключения проб-агентов</p>
    </div>`;
  }

  const desktop = `
  <div class="overflow-x-auto hidden md:block">
  <table class="rank-table">
    <thead><tr>
      <th>#</th><th>Сервис</th><th>Страна теста</th>
      <th class="sortable" data-sort="ping">Ping<span class="arrow">↕</span></th>
      <th title="Разброс задержки между измерениями">Jitter</th>
      <th>Packet Loss</th>
      <th class="sortable" data-sort="speed">Скорость<span class="arrow">↕</span></th>
      <th>Доступность YT</th>
      <th class="sortable" data-sort="price">Цена<span class="arrow">↕</span></th>
      <th class="sortable" data-sort="value" title="70% рейтинга качества + 30% оценки цены">Цена/качество<span class="arrow">↕</span></th>
      <th>Измерено</th>
    </tr></thead>
    <tbody>
    ${rows.map((r, i) => `
      <tr>
        <td class="mono text-dim">${String(i + 1).padStart(2, '0')}</td>
        <td>
          <a href="/vpn/${r.slug}/" class="flex items-center gap-2 font-semibold text-txt hover:text-cyan">
            ${r.name}
            <span class="chip !text-[9px] !px-1.5 !py-0">${r.category}</span>
            ${r.free ? '<span class="chip chip-good !text-[9px] !px-1.5 !py-0">Free</span>' : ''}
            ${r.own ? '<span class="chip chip-good !text-[9px] !px-1.5 !py-0">Наш проект</span>' : ''}
          </a>
        </td>
        <td class="text-muted">${r.country}</td>
        <td>${dot(pingQ(r.ping))} ${num(pingQ(r.ping), r.ping + ' мс')}</td>
        <td>${num(jitterQ(r.jitter), r.jitter + ' мс')}</td>
        <td>${num(lossQ(r.loss), r.loss + '%')}</td>
        <td>${num(speedQ(r.speed), r.speed + ' Мбит/с')}</td>
        <td>${dot(availQ(r.availability))} ${num(availQ(r.availability), r.availability + '%')}</td>
        <td class="text-muted text-xs">${r.priceFrom}</td>
        <td><span class="mono px-1.5 py-0.5 rounded-md border border-line" style="color:${COLORS[availQ(r.availability)]}">${Math.round(valueScore(r))}</span></td>
        <td class="mono text-dim text-xs">${fmtAt(r.measuredAt)}</td>
      </tr>`).join('')}
    </tbody>
  </table></div>`;

  const mobile = `
  <div class="md:hidden flex flex-col gap-2">
  ${rows.map((r, i) => `
    <a href="/vpn/${r.slug}/" class="card p-3.5 block">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <span class="mono text-dim text-xs">${String(i + 1).padStart(2, '0')}</span>
          <span class="font-bold truncate">${r.name}</span>
          <span class="chip !text-[9px] !px-1.5 !py-0">${r.category}</span>
          ${r.own ? '<span class="chip chip-good !text-[9px] !px-1.5 !py-0">Наш</span>' : ''}
        </div>
        <span class="mono text-xs px-2 py-0.5 rounded-md border border-line" title="Оценка цена/качество" style="color:${COLORS[availQ(r.availability)]}">${Math.round(valueScore(r))}</span>
      </div>
      <div class="grid grid-cols-4 gap-2 mt-3 text-center">
        <div><p class="text-[9.5px] uppercase tracking-wider text-dim">Ping</p><p class="mono text-[13px]" style="color:${COLORS[pingQ(r.ping)]}">${r.ping}<span class="text-[9px] text-dim"> мс</span></p></div>
        <div><p class="text-[9.5px] uppercase tracking-wider text-dim">Jitter</p><p class="mono text-[13px]" style="color:${COLORS[jitterQ(r.jitter)]}">${r.jitter}</p></div>
        <div><p class="text-[9.5px] uppercase tracking-wider text-dim">Loss</p><p class="mono text-[13px]" style="color:${COLORS[lossQ(r.loss)]}">${r.loss}%</p></div>
        <div><p class="text-[9.5px] uppercase tracking-wider text-dim">Скор.</p><p class="mono text-[13px]" style="color:${COLORS[speedQ(r.speed)]}">${r.speed}</p></div>
      </div>
      <div class="flex items-center justify-between mt-3 text-xs">
        <span class="text-muted">${r.country}</span>
        <span class="flex items-center gap-1.5 ${availQ(r.availability) === 'good' ? 'text-good' : 'text-warn'}">${dot(availQ(r.availability))} ${r.availability}%</span>
      </div>
      <p class="text-[11px] text-dim mt-2">${r.priceFrom}</p>
    </a>`).join('')}
  </div>`;

  return desktop + mobile;
}
