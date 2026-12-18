<div align="center">

<img src="./docs/hero.svg" alt="VPNYouTube.com — доступность YouTube через VPN и прокси в цифрах, а не в рекламе" width="100%">

[![Astro 5](https://img.shields.io/badge/Astro-5.x-0a0b10?style=flat-square&logo=astro&logoColor=38bdf8)](https://astro.build)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0a0b10?style=flat-square&logo=tailwindcss&logoColor=38bdf8)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-typed-0a0b10?style=flat-square&logo=typescript&logoColor=38bdf8)](https://www.typescriptlang.org)
[![SSG](https://img.shields.io/badge/SSG-static-0a0b10?style=flat-square)](./astro.config.mjs)
[![URLs](https://img.shields.io/badge/URLs-69-0a0b10?style=flat-square)](https://vpnyoutube.com/sitemap-index.xml)
[![данные синтетика](https://img.shields.io/badge/%D0%B4%D0%B0%D0%BD%D0%BD%D1%8B%D0%B5-%D1%81%D0%B8%D0%BD%D1%82%D0%B5%D1%82%D0%B8%D0%BA%D0%B0-ffb020?style=flat-square&labelColor=0a0b10)](https://vpnyoutube.com/methodology/)

**Независимый мониторинг доступности YouTube через VPN и прокси для русскоязычной аудитории.**

*Смотрим на измерения — а не на обещания вендоров.*

[Сайт](https://vpnyoutube.com) · [Каталог](https://vpnyoutube.com/vpn/) · [Страны](https://vpnyoutube.com/countries/) · [Методология](https://vpnyoutube.com/methodology/) · [Протоколы](https://vpnyoutube.com/info/protocols/)

</div>

> [!IMPORTANT]
> **Все сетевые метрики на сайте синтетические.** Реальных проб пока нет: у всех 25 сервисов `measurement === null`. Числа создаёт детерминированный генератор `src/data/demo.ts`, а интерфейс открыто помечает прогон как «Тестовый прогон» или «Демо». Это витрина методики и архитектуры — а не рейтинг «лучшего VPN».

## ⚡ Коротко

| Что | Сколько | Детали |
|---|---|---|
| 🧩 **Бренды в каталоге** | **25** | 24 VPN + 1 прокси · 28 источников цен · 102 тарифа · 8 с бесплатным тарифом или триалом |
| 🌍 **География** | **40 локаций** | 38 стран · 22 VPN-узла · 13 региональных · 5 community |
| 🧠 **Протоколы** | **25** | 8 рекомендуемых · 14 актуальных · 2 устаревших · 1 сломанный |
| 🗂 **Страницы** | **69 URL** | 70 HTML-файлов · sitemap · robots.txt · OG-изображение |
| 🧪 **Демо-пробы** | **1000** | full: 25 сервисов × 40 локаций; demo: 12 сервисов, 3–7 на локацию |
| 📦 **Клиентский JS** | **17 КБ** | 4 минифицированных файла: карта, графики, фильтры. Без фреймворков |

Каталог отвечает на вопрос «сколько стоит и что обещает вендор», измерения — на вопрос «как это работает на самом деле». Эти данные никогда не смешиваются: цены и заявления вендоров лежат в одном типе, сетевые метрики — в другом.

## 🧭 Как это работает

```mermaid
flowchart LR
  subgraph DATA["Данные"]
    direction TB
    CAT["providers.ts<br/>25 брендов · 28 источников цен"]
    GEO["locations.ts<br/>38 стран · 40 локаций"]
    PRO["protocols.ts<br/>25 протоколов"]
    GOO["google-services.ts<br/>8 эндпоинтов Google"]
    DEMO["demo.ts<br/>seeded PRNG"]
  end

  subgraph BUILD["Astro 5 · SSG"]
    direction TB
    MODE["config.ts<br/>PUBLIC_DATA_MODE"]
    RANK["rank-render.ts<br/>общий рендерер рейтинга"]
    PAGES["src/pages<br/>69 URL"]
  end

  subgraph OUT["dist/"]
    HTML["HTML + inline CSS"]
    SITEMAP["sitemap · robots.txt"]
  end

  CAT --> RANK
  GEO --> RANK
  PRO --> PAGES
  GOO --> PAGES
  DEMO --> RANK
  MODE --> DEMO
  RANK --> PAGES
  PAGES --> HTML
  HTML --> SITEMAP
```

1. **Данные лежат рядом с интерфейсом.** Каталог, локации, протоколы и Google-эндпоинты — обычные TypeScript-модули с типами, а не JSON из CMS.
2. **Сборка — один проход.** Astro читает данные, считает демо-измерения (seeded PRNG — одинаковый результат при каждом билде) и отдаёт статический HTML с инлайн-CSS.
3. **Одна модель — много страниц.** `src/pages/vpn/[slug].astro` и `src/pages/countries/[slug].astro` генерируют все карточки из массивов: добавили бренд — появилась страница, ссылки, рейтинг и sitemap.

## 📊 Графики проекта

<table>
<tr>
<td width="50%" align="center"><img src="./docs/chart-protocols.svg" alt="Средняя скорость и маскировка от DPI по семействам протоколов" width="100%"></td>
<td width="50%" align="center"><img src="./docs/chart-coverage.svg" alt="Распределение 40 локаций мониторинга по типу зонда" width="100%"></td>
</tr>
</table>

Слева — энциклопедия протоколов: две относительные экспертные шкалы (1–5), а не сетевые замеры. Видно главный компромисс: обфускация и современные протоколы выигрывают в маскировке от DPI, классические VPN — в скорости и простоте.

Справа — сетка мониторинга: 40 локаций в 38 странах, разделённые на три типа зондов. `full`-режим даёт 1000 демо-проб на сборку, `demo` — компактный прогон по 12 сервисам.

Оба SVG генерируются из исходных данных командой `node scripts/gen-readme-assets.mjs`: графики пересчитываются из тех же модулей, что использует сайт.

## 🧱 Честность данных

```mermaid
erDiagram
  COUNTRY ||--o{ LOCATION : "содержит"
  SERVICE ||--o{ TARIFF : "тарифы"
  SERVICE ||--o{ PRICE_SOURCE : "источники цен"
  SERVICE ||--o{ DEMO_METRIC : "демо-измерение"
  LOCATION ||--o{ DEMO_METRIC : "демо-измерение"

  SERVICE {
    string slug
    string name
    string category
    boolean hasFreeTier
    string measurement "null — реальных измерений нет"
  }
  TARIFF {
    string name
    string price
  }
  PRICE_SOURCE {
    string domain
    string url
    string parsed
  }
  LOCATION {
    string id
    string city
    string probe "vpn | regional | community"
  }
  DEMO_METRIC {
    number ping
    number jitter
    number loss
    number speed
    number availability
    boolean isDemo "синтетика"
  }
```

Три правила, зашитые в типы и в интерфейс:

- **Каталог — только факты.** Цены, тарифы и домены спарсены со страниц вендоров (`VPN-competitors-2026-11-11.md`); заявления вендора помечены как заявления, а не как измерения. Нет данных — на сайте написано «Нет данных», а не придумано число.
- **Измерения — отдельная модель.** `measurement` в каталоге равен `null`. Демо-метрики живут в `demo.ts` и подписаны чипами «Демо» / «Тестовый прогон».
- **`priceNormRub` — условная сортировка, а не цена.** Курсы фиксированы (1 $ ≈ 80 ₽, 1 € ≈ 90 ₽, 1 ฿ ≈ 2,2 ₽), периоды тарифов не сопоставимы. Это влияет только на порядок строк в демо-таблице.

## 🗂 Структура

```text
vpnyoutube.com/
├── src/
│   ├── data/               # 9 файлов: каталог, локации, протоколы, демо-генератор
│   ├── lib/rank-render.ts  # общий рендерер рейтинга (SSR + клиент)
│   ├── components/         # 13 компонентов: карта, графики, рейтинг, партнёры
│   ├── layouts/            # BaseLayout (SEO) + PageLayout
│   ├── pages/              # 9 файлов маршрутов → 69 URL
│   └── styles/global.css   # Tailwind 4 + палитра в CSS-переменных
├── public/                 # favicon, og.svg, robots.txt
├── scripts/                # карта мира, смоук-тесты, скриншоты, README-ассеты
├── docs/                   # SVG-баннер и графики для этого README
├── .env.example            # PUBLIC_DATA_MODE=demo|full
├── .deploy.env.example     # шаблон адреса деплоя (реальный .deploy.env — в .gitignore)
└── astro.config.mjs        # static, sitemap, inline CSS
```

## 🚀 Быстрый старт

Нужен Node.js 20+.

| Команда | Что делает |
|---|---|
| `npm install` | зависимости |
| `npm run dev` | dev-сервер на `localhost:4321` |
| `npm run build` | прод-сборка в `dist/` (70 HTML-файлов) |
| `npm run preview` | локальный прод-сервер |
| `npm run deploy` | сборка + rsync (адрес из `.deploy.env`) |

Режим данных переключается переменной окружения:

```bash
cp .env.example .env
# затем задайте PUBLIC_DATA_MODE: demo — компактный прогон, full — весь каталог на всех локациях
```

Вспомогательные скрипты:

| Скрипт | Назначение |
|---|---|
| `node scripts/gen-world-dots.mjs` | перегенерация точечной карты мира (2444 точки) |
| `node scripts/gen-readme-assets.mjs` | SVG-баннер и графики для README из данных |
| `node scripts/smoke.mjs` | смоук-тест клиентского JS (нужен Playwright) |
| `node scripts/test-price.mjs` | проверка сортировок и фильтров рейтинга |
| `node scripts/shots.mjs` | скриншоты страниц в desktop/mobile |

## 🛰 Деплой

```mermaid
sequenceDiagram
  autonumber
  actor Dev as Разработчик
  participant CLI as npm run deploy
  participant Build as Astro build
  participant Rsync as rsync
  participant Web as Сервер HestiaCP
  Dev->>CLI: запуск, адрес в .deploy.env
  CLI->>Build: сборка dist/
  Build-->>CLI: 70 HTML-файлов
  CLI->>Rsync: rsync -az --delete
  Rsync->>Web: синхронизация public_html
  Web-->>Dev: 69 URL в sitemap
```

<details>
<summary><b>Настройка деплоя</b></summary>

```bash
cp .deploy.env.example .deploy.env
# впишите свой адрес: user@host:/path/to/public_html/
npm run deploy
```

`.deploy.env` — локальный файл, исключённый из git. Поддерживаются `DEPLOY_TARGET` (обязательно) и `DEPLOY_SSH_KEY` (необязательно, если подключение идёт не через ssh-agent). Сервер должен отдавать `/_astro/*` с `Cache-Control: immutable` и включённым gzip/brotli.

</details>

## 🔐 Приватные данные

В репозитории нет адресов серверов, логинов и ключей — и это проверяется, а не декларируется:

- `.env`, `.deploy.env` и их локальные варианты исключены; в git попадают только `.env.example` / `.deploy.env.example` без значений.
- Ключи и сертификаты (`*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.keystore`, `id_rsa*`, `id_ed25519*`), каталог `.ssh/`, `secrets/`, `credentials*.json` — под игнором.
- Артефакты сборки и локальные проверки (`dist/`, `.astro/`, `shots/`, `lighthouse*.json`, логи) не коммитятся.

## 🧪 Качество

Замер на локальном прод-сервере (`npm run preview`), прод-сборка:

| Аудит | Desktop | Mobile |
|---|---|---|
| **Performance** | **100** | **98** |
| LCP | 0,5 с | 1,8 с |
| CLS | 0,018 | 0,064 |
| TBT | 0 мс | 0 мс |
| Accessibility / SEO / Best Practices | 96+ / 100 / 100 | — |

Что помогает держать цифры: статический HTML без клиентских фреймворков, CSS инлайнится в страницу, шрифты самохостятся woff2-сабсетами, карта и графики — собственный SVG/DOM-код (~17 КБ JS на всё). Перед релизом стоит перепроверить Lighthouse на реальном домене — после CDN и HTTP-кеша цифры могут отличаться.

## 🗺 Что дальше

```mermaid
timeline
  title От каталога к реальным измерениям
  section Ноябрь 2026
    Каталог : 25 брендов : 28 источников цен : 102 тарифа
  section Декабрь 2026
    Интерфейс : карта и графики : демо-прогон : 69 URL
  section Следующий шаг
    Агенты : browser / vpn / regional / community
    Замена демо : тот же интерфейс : measurement вместо null
```

Схема измерений уже повторяет будущую сеть агентов: проба привязана к провайдеру, локации и типу зонда. Когда появятся реальные probing-агенты, сайт не придётся переделывать — только убрать демо-метки.

## 🤝 Как добавить сервис

1. Откройте `src/data/providers.ts` и добавьте объект в `services` — только факты со страницы тарифов.
2. Запустите `PUBLIC_DATA_MODE=demo npm run dev`, затем `npm run build`.
3. Проверьте новую карточку `/vpn/<slug>/`, попадание в sitemap и сортировки на `/vpn/`.

```ts
{
  slug: 'new-service',
  name: 'New Service',
  domains: ['newservice.com'],
  website: 'https://newservice.com/pricing',
  category: 'VPN',                  // 'VPN' | 'Proxy' | 'Нет данных'
  connectionType: '…',              // только формулировка вендора
  hasFreeTier: false,
  priceFrom: 'от …',
  priceNormRub: null,               // условная нормализация, не реальная цена
  priceNote: 'Источник: страница тарифов, дата парсинга ниже',
  tariffs: [{ name: 'Basic', price: '…' }],
  sources: [{ domain: 'newservice.com', url: 'https://newservice.com/pricing', parsed: '2026-12-18' }],
  measurement: null,                // реальных измерений нет
}
```

Карточка, страницы страны, рейтинг и sitemap обновятся сами: маршруты строятся из массивов, а не из ручных списков.

<div align="center">

<sub>Сделано на Astro 5 · Tailwind CSS 4 · TypeScript · без клиентских фреймворков</sub>

<sub><a href="https://vpnyoutube.com">vpnyoutube.com</a> · данные о тарифах — из открытых страниц вендоров · измерения на сайте — синтетические</sub>

</div>
