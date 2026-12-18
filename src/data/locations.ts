import type { DemoLocation } from './types';

/**
 * Локации и страны мониторинга (демо-сетка узлов).
 * lat/lon — географические координаты города; base* — параметры ДЕМО-генератора,
 * приближённые к типичной задержке из РФ до соответствующего региона.
 * Это НЕ реальные измерения.
 */

export interface Country {
  slug: string;
  name: string;
  nameEn: string;
  flag: string;
}

export interface LocationDef {
  id: string;
  city: string;
  cityEn: string;
  countrySlug: string;
  lat: number;
  lon: number;
  probe: 'vpn' | 'regional' | 'community';
  basePing: number;
  baseJitter: number;
  baseLoss: number;
  baseSpeed: number;
}

export const countries: Country[] = [
  { slug: 'germany', name: 'Германия', nameEn: 'Germany', flag: '🇩🇪' },
  { slug: 'netherlands', name: 'Нидерланды', nameEn: 'Netherlands', flag: '🇳🇱' },
  { slug: 'finland', name: 'Финляндия', nameEn: 'Finland', flag: '🇫🇮' },
  { slug: 'sweden', name: 'Швеция', nameEn: 'Sweden', flag: '🇸🇪' },
  { slug: 'estonia', name: 'Эстония', nameEn: 'Estonia', flag: '🇪🇪' },
  { slug: 'latvia', name: 'Латвия', nameEn: 'Latvia', flag: '🇱🇻' },
  { slug: 'lithuania', name: 'Литва', nameEn: 'Lithuania', flag: '🇱🇹' },
  { slug: 'poland', name: 'Польша', nameEn: 'Poland', flag: '🇵🇱' },
  { slug: 'czech', name: 'Чехия', nameEn: 'Czechia', flag: '🇨🇿' },
  { slug: 'slovakia', name: 'Словакия', nameEn: 'Slovakia', flag: '🇸🇰' },
  { slug: 'switzerland', name: 'Швейцария', nameEn: 'Switzerland', flag: '🇨🇭' },
  { slug: 'hungary', name: 'Венгрия', nameEn: 'Hungary', flag: '🇭🇺' },
  { slug: 'austria', name: 'Австрия', nameEn: 'Austria', flag: '🇦🇹' },
  { slug: 'romania', name: 'Румыния', nameEn: 'Romania', flag: '🇷🇴' },
  { slug: 'bulgaria', name: 'Болгария', nameEn: 'Bulgaria', flag: '🇧🇬' },
  { slug: 'serbia', name: 'Сербия', nameEn: 'Serbia', flag: '🇷🇸' },
  { slug: 'croatia', name: 'Хорватия', nameEn: 'Croatia', flag: '🇭🇷' },
  { slug: 'greece', name: 'Греция', nameEn: 'Greece', flag: '🇬🇷' },
  { slug: 'denmark', name: 'Дания', nameEn: 'Denmark', flag: '🇩🇰' },
  { slug: 'norway', name: 'Норвегия', nameEn: 'Norway', flag: '🇳🇴' },
  { slug: 'france', name: 'Франция', nameEn: 'France', flag: '🇫🇷' },
  { slug: 'uk', name: 'Великобритания', nameEn: 'United Kingdom', flag: '🇬🇧' },
  { slug: 'italy', name: 'Италия', nameEn: 'Italy', flag: '🇮🇹' },
  { slug: 'spain', name: 'Испания', nameEn: 'Spain', flag: '🇪🇸' },
  { slug: 'portugal', name: 'Португалия', nameEn: 'Portugal', flag: '🇵🇹' },
  { slug: 'israel', name: 'Израиль', nameEn: 'Israel', flag: '🇮🇱' },
  { slug: 'moldova', name: 'Молдова', nameEn: 'Moldova', flag: '🇲🇩' },
  { slug: 'turkey', name: 'Турция', nameEn: 'Türkiye', flag: '🇹🇷' },
  { slug: 'armenia', name: 'Армения', nameEn: 'Armenia', flag: '🇦🇲' },
  { slug: 'georgia', name: 'Грузия', nameEn: 'Georgia', flag: '🇬🇪' },
  { slug: 'kazakhstan', name: 'Казахстан', nameEn: 'Kazakhstan', flag: '🇰🇿' },
  { slug: 'uae', name: 'ОАЭ', nameEn: 'UAE', flag: '🇦🇪' },
  { slug: 'singapore', name: 'Сингапур', nameEn: 'Singapore', flag: '🇸🇬' },
  { slug: 'south-korea', name: 'Южная Корея', nameEn: 'South Korea', flag: '🇰🇷' },
  { slug: 'hong-kong', name: 'Гонконг', nameEn: 'Hong Kong', flag: '🇭🇰' },
  { slug: 'japan', name: 'Япония', nameEn: 'Japan', flag: '🇯🇵' },
  { slug: 'brazil', name: 'Бразилия', nameEn: 'Brazil', flag: '🇧🇷' },
  { slug: 'usa', name: 'США', nameEn: 'United States', flag: '🇺🇸' },
];

export const locations: LocationDef[] = [
  { id: 'de-fra', city: 'Франкфурт', cityEn: 'Frankfurt', countrySlug: 'germany', lat: 50.11, lon: 8.68, probe: 'vpn', basePing: 62, baseJitter: 4, baseLoss: 0.3, baseSpeed: 58 },
  { id: 'de-ber', city: 'Берлин', cityEn: 'Berlin', countrySlug: 'germany', lat: 52.52, lon: 13.4, probe: 'regional', basePing: 68, baseJitter: 5, baseLoss: 0.4, baseSpeed: 52 },
  { id: 'nl-ams', city: 'Амстердам', cityEn: 'Amsterdam', countrySlug: 'netherlands', lat: 52.37, lon: 4.9, probe: 'vpn', basePing: 58, baseJitter: 4, baseLoss: 0.3, baseSpeed: 60 },
  { id: 'fi-hel', city: 'Хельсинки', cityEn: 'Helsinki', countrySlug: 'finland', lat: 60.17, lon: 24.94, probe: 'regional', basePing: 36, baseJitter: 3, baseLoss: 0.2, baseSpeed: 66 },
  { id: 'se-sto', city: 'Стокгольм', cityEn: 'Stockholm', countrySlug: 'sweden', lat: 59.33, lon: 18.07, probe: 'vpn', basePing: 48, baseJitter: 4, baseLoss: 0.3, baseSpeed: 57 },
  { id: 'ee-tll', city: 'Таллин', cityEn: 'Tallinn', countrySlug: 'estonia', lat: 59.44, lon: 24.75, probe: 'regional', basePing: 40, baseJitter: 3, baseLoss: 0.2, baseSpeed: 60 },
  { id: 'lv-rix', city: 'Рига', cityEn: 'Riga', countrySlug: 'latvia', lat: 56.95, lon: 24.11, probe: 'regional', basePing: 38, baseJitter: 3, baseLoss: 0.2, baseSpeed: 58 },
  { id: 'lt-vno', city: 'Вильнюс', cityEn: 'Vilnius', countrySlug: 'lithuania', lat: 54.69, lon: 25.28, probe: 'vpn', basePing: 42, baseJitter: 4, baseLoss: 0.3, baseSpeed: 55 },
  { id: 'pl-waw', city: 'Варшава', cityEn: 'Warsaw', countrySlug: 'poland', lat: 52.23, lon: 21.01, probe: 'vpn', basePing: 50, baseJitter: 5, baseLoss: 0.4, baseSpeed: 50 },
  { id: 'cz-prg', city: 'Прага', cityEn: 'Prague', countrySlug: 'czech', lat: 50.08, lon: 14.44, probe: 'community', basePing: 64, baseJitter: 6, baseLoss: 0.5, baseSpeed: 44 },
  { id: 'sk-btc', city: 'Братислава', cityEn: 'Bratislava', countrySlug: 'slovakia', lat: 48.15, lon: 17.11, probe: 'vpn', basePing: 60, baseJitter: 5, baseLoss: 0.4, baseSpeed: 48 },
  { id: 'ch-zrh', city: 'Цюрих', cityEn: 'Zurich', countrySlug: 'switzerland', lat: 47.37, lon: 8.54, probe: 'vpn', basePing: 72, baseJitter: 5, baseLoss: 0.4, baseSpeed: 54 },
  { id: 'at-vie', city: 'Вена', cityEn: 'Vienna', countrySlug: 'austria', lat: 48.21, lon: 16.37, probe: 'regional', basePing: 74, baseJitter: 5, baseLoss: 0.5, baseSpeed: 50 },
  { id: 'hu-bud', city: 'Будапешт', cityEn: 'Budapest', countrySlug: 'hungary', lat: 47.5, lon: 19.04, probe: 'regional', basePing: 68, baseJitter: 6, baseLoss: 0.6, baseSpeed: 46 },
  { id: 'hr-zag', city: 'Загреб', cityEn: 'Zagreb', countrySlug: 'croatia', lat: 45.81, lon: 15.98, probe: 'community', basePing: 72, baseJitter: 7, baseLoss: 0.7, baseSpeed: 42 },
  { id: 'gr-ath', city: 'Афины', cityEn: 'Athens', countrySlug: 'greece', lat: 37.98, lon: 23.73, probe: 'vpn', basePing: 86, baseJitter: 8, baseLoss: 0.9, baseSpeed: 38 },
  { id: 'ro-buc', city: 'Бухарест', cityEn: 'Bucharest', countrySlug: 'romania', lat: 44.43, lon: 26.1, probe: 'vpn', basePing: 66, baseJitter: 6, baseLoss: 0.6, baseSpeed: 44 },
  { id: 'bg-sof', city: 'София', cityEn: 'Sofia', countrySlug: 'bulgaria', lat: 42.7, lon: 23.32, probe: 'community', basePing: 74, baseJitter: 7, baseLoss: 0.8, baseSpeed: 40 },
  { id: 'rs-beg', city: 'Белград', cityEn: 'Belgrade', countrySlug: 'serbia', lat: 44.79, lon: 20.45, probe: 'vpn', basePing: 70, baseJitter: 7, baseLoss: 1.0, baseSpeed: 38 },
  { id: 'fr-par', city: 'Париж', cityEn: 'Paris', countrySlug: 'france', lat: 48.86, lon: 2.35, probe: 'regional', basePing: 78, baseJitter: 6, baseLoss: 0.5, baseSpeed: 48 },
  { id: 'uk-lon', city: 'Лондон', cityEn: 'London', countrySlug: 'uk', lat: 51.51, lon: -0.13, probe: 'vpn', basePing: 82, baseJitter: 7, baseLoss: 0.6, baseSpeed: 46 },
  { id: 'it-mil', city: 'Милан', cityEn: 'Milan', countrySlug: 'italy', lat: 45.46, lon: 9.19, probe: 'vpn', basePing: 84, baseJitter: 7, baseLoss: 0.6, baseSpeed: 44 },
  { id: 'es-mad', city: 'Мадрид', cityEn: 'Madrid', countrySlug: 'spain', lat: 40.42, lon: -3.7, probe: 'vpn', basePing: 98, baseJitter: 8, baseLoss: 0.8, baseSpeed: 40 },
  { id: 'pt-lis', city: 'Лиссабон', cityEn: 'Lisbon', countrySlug: 'portugal', lat: 38.72, lon: -9.14, probe: 'vpn', basePing: 102, baseJitter: 9, baseLoss: 0.9, baseSpeed: 38 },
  { id: 'dk-cph', city: 'Копенгаген', cityEn: 'Copenhagen', countrySlug: 'denmark', lat: 55.68, lon: 12.57, probe: 'vpn', basePing: 60, baseJitter: 5, baseLoss: 0.4, baseSpeed: 52 },
  { id: 'no-osl', city: 'Осло', cityEn: 'Oslo', countrySlug: 'norway', lat: 59.91, lon: 10.75, probe: 'regional', basePing: 56, baseJitter: 5, baseLoss: 0.4, baseSpeed: 52 },
  { id: 'md-kiv', city: 'Кишинёв', cityEn: 'Chișinău', countrySlug: 'moldova', lat: 47.01, lon: 28.86, probe: 'community', basePing: 55, baseJitter: 8, baseLoss: 1.2, baseSpeed: 38 },
  { id: 'tr-ist', city: 'Стамбул', cityEn: 'Istanbul', countrySlug: 'turkey', lat: 41.01, lon: 28.98, probe: 'regional', basePing: 92, baseJitter: 9, baseLoss: 1.8, baseSpeed: 34 },
  { id: 'am-evn', city: 'Ереван', cityEn: 'Yerevan', countrySlug: 'armenia', lat: 40.18, lon: 44.51, probe: 'regional', basePing: 60, baseJitter: 6, baseLoss: 0.6, baseSpeed: 42 },
  { id: 'ge-tbs', city: 'Тбилиси', cityEn: 'Tbilisi', countrySlug: 'georgia', lat: 41.72, lon: 44.79, probe: 'community', basePing: 66, baseJitter: 7, baseLoss: 0.8, baseSpeed: 40 },
  { id: 'kz-ala', city: 'Алматы', cityEn: 'Almaty', countrySlug: 'kazakhstan', lat: 43.24, lon: 76.89, probe: 'regional', basePing: 58, baseJitter: 5, baseLoss: 0.5, baseSpeed: 45 },
  { id: 'ae-dxb', city: 'Дубай', cityEn: 'Dubai', countrySlug: 'uae', lat: 25.2, lon: 55.27, probe: 'vpn', basePing: 108, baseJitter: 9, baseLoss: 1.0, baseSpeed: 36 },
  { id: 'il-tlv', city: 'Тель-Авив', cityEn: 'Tel Aviv', countrySlug: 'israel', lat: 32.09, lon: 34.78, probe: 'vpn', basePing: 96, baseJitter: 9, baseLoss: 1.1, baseSpeed: 36 },
  { id: 'sg-sin', city: 'Сингапур', cityEn: 'Singapore', countrySlug: 'singapore', lat: 1.35, lon: 103.82, probe: 'vpn', basePing: 148, baseJitter: 10, baseLoss: 1.0, baseSpeed: 34 },
  { id: 'kr-sel', city: 'Сеул', cityEn: 'Seoul', countrySlug: 'south-korea', lat: 37.57, lon: 126.98, probe: 'regional', basePing: 150, baseJitter: 11, baseLoss: 1.1, baseSpeed: 34 },
  { id: 'hk-hkg', city: 'Гонконг', cityEn: 'Hong Kong', countrySlug: 'hong-kong', lat: 22.32, lon: 114.17, probe: 'vpn', basePing: 152, baseJitter: 11, baseLoss: 1.4, baseSpeed: 30 },
  { id: 'jp-tyo', city: 'Токио', cityEn: 'Tokyo', countrySlug: 'japan', lat: 35.68, lon: 139.69, probe: 'regional', basePing: 158, baseJitter: 12, baseLoss: 1.2, baseSpeed: 32 },
  { id: 'br-sao', city: 'Сан-Паулу', cityEn: 'São Paulo', countrySlug: 'brazil', lat: -23.55, lon: -46.63, probe: 'vpn', basePing: 175, baseJitter: 14, baseLoss: 2.0, baseSpeed: 26 },
  { id: 'us-nyc', city: 'Нью-Йорк', cityEn: 'New York', countrySlug: 'usa', lat: 40.71, lon: -74.01, probe: 'vpn', basePing: 118, baseJitter: 8, baseLoss: 0.8, baseSpeed: 40 },
  { id: 'us-lax', city: 'Лос-Анджелес', cityEn: 'Los Angeles', countrySlug: 'usa', lat: 34.05, lon: -118.24, probe: 'vpn', basePing: 158, baseJitter: 10, baseLoss: 1.2, baseSpeed: 32 },
];

export const countryBySlug = Object.fromEntries(countries.map((c) => [c.slug, c]));
export const locationById = Object.fromEntries(locations.map((l) => [l.id, l]));
export const locationsByCountry = (slug: string) => locations.filter((l) => l.countrySlug === slug);

/** Точка мониторинга (origin): Москва. */
export const ORIGIN = { city: 'Москва', lat: 55.75, lon: 37.62 };
