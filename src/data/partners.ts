/**
 * Партнёры проекта — коммерческие размещения.
 *
 * Правила честности (действуют без исключений):
 * 1. Партнёрство НИКАК не влияет на измерения, демо-метрики и позиции
 *    в рейтинге — рейтинг строится только из данных проб.
 * 2. Все партнёрские ссылки помечены rel="nofollow sponsored" и видимой
 *    маркировкой «Партнёрская ссылка» / «Реклама».
 * 3. В описании партнёра — только факты из каталога (цены, тарифы),
 *    никаких выдуманных характеристик качества.
 */

export interface Partner {
  /** slug сервиса из каталога (src/data/providers.ts) */
  slug: string;
  /** Партнёрская (реферальная) ссылка. */
  affiliateUrl: string;
  /** Текст кнопки. */
  ctaLabel: string;
  /** Фактическая строка из каталога — без оценок качества. */
  tagline: string;
  /** Собственный продукт сети (не внешняя реклама). */
  own?: boolean;
}

export const partners: Partner[] = [
  {
    slug: 'turandot',
    own: true,
    affiliateUrl: 'https://t.me/vpnstarpbot',
    ctaLabel: 'Открыть Turandot — бесплатно',
    tagline: 'полностью бесплатный · авто-выбор сервера · маршрутизация по сайтам и приложениям · Windows, macOS, Android, iOS, TV, роутеры',
  },
  {
    slug: 'bebra',
    affiliateUrl: 'https://bit.ly/bebravpn#rmw3dgxlr',
    ctaLabel: 'Оформить Bebra',
    tagline: 'от 1,90 $/мес (2 года + 6 мес в подарок) · 187 стран (заявлено) · Рунет напрямую',
  },
  {
    slug: 'prostor-vpn',
    affiliateUrl: 'https://t.me/vpn_prostor_bot?start=p_E48114EA',
    ctaLabel: 'Открыть Telegram-бота',
    tagline: 'оплата только за трафик, без абонплаты · пакеты от 50 ₽ (10 ГБ) · безлимит устройств',
  },
];

export const partnerBySlug: Record<string, Partner> = Object.fromEntries(
  partners.map((p) => [p.slug, p])
);
