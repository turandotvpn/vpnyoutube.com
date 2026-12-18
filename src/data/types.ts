/**
 * Модель данных VPNYouTube.
 *
 * Ключевое правило: КАТАЛОГ (справочник) и ИЗМЕРЕНИЯ разделены.
 * В каталоге лежат только факты из публичных страниц тарифов (см. VPN-competitors-2026-11-11.md).
 * Любые сетевые показатели приходят из src/data/demo.ts с флагом isDemo: true.
 * Реальных измерений на данный момент нет: measurement === null.
 */

export type Category = 'VPN' | 'Proxy' | 'Нет данных';

export interface Tariff {
  name: string;
  price: string;
}

export interface PriceSource {
  domain: string;
  url: string;
  parsed: string;
}

export interface Service {
  slug: string;
  name: string;
  /** Один бренд может иметь несколько доменов / страниц с ценами. */
  domains: string[];
  website: string;
  category: Category;
  /** Только то, что явно указано на странице тарифов. Иначе «Нет данных». */
  connectionType: string;
  /** Есть бесплатный тариф / пробный период за 0. */
  hasFreeTier: boolean;
  /** Минимальная найденная цена в формулировке источника. */
  priceFrom: string;
  /**
   * Условное приведение к ₽/мес ИСКЛЮЧИТЕЛЬНО для демо-сортировки.
   * Курсы условные, периоды и условия тарифов не сопоставимы напрямую.
   * Это НЕ реальная цена и НЕ рекомендация.
   */
  priceNormRub: number | null;
  priceNote?: string;
  tariffs: Tariff[];
  sources: PriceSource[];
  /** Заявления вендора с его страницы тарифов (не проверенные измерения). */
  vendorClaims?: string[];
  /** Реальные измерения отсутствуют. */
  measurement: null;
}

export interface DemoLocation {
  slug: string;
  country: string;
  countrySlug: string;
  countryEn: string;
  city: string;
  cityEn: string;
  flag: string;
  lat: number;
  lon: number;
  ping: number;
  jitter: number;
  loss: number;
  speed: number;
  availability: number;
  /** probeId: к какому типу измерительного узла относится демо-точка. */
  probe: 'vpn' | 'regional' | 'community';
}

export interface DemoServiceMetrics {
  slug: string;
  locationSlug: string;
  ping: number;
  jitter: number;
  loss: number;
  speed: number;
  availability: number;
  score: number;
  measuredAt: string;
}

export interface GoogleService {
  id: string;
  name: string;
  endpoint: string;
  /** Что именно измеряется — разные типы проверок не смешиваются. */
  probeType: string;
  availability: number;
  dnsMs: number;
  tcpMs: number;
  tlsMs: number;
  httpMs: number;
  /** Только для видео-зависимых эндпоинтов: время до первого кадра. */
  videoStartMs: number | null;
  note: string;
}

export type Quality = 'good' | 'warn' | 'poor' | 'down' | 'none';
