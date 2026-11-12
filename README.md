# MacFlow — сайт

Промо-сайт приложения **MacFlow** (живые обои для macOS): каталог обоев, тарифы,
страница загрузки, поддержка, личный кабинет и демо-админка.

## Стек

| Слой        | Технологии                                                              |
| ----------- | ----------------------------------------------------------------------- |
| Framework   | Next.js 15 (App Router), React 19, TypeScript (strict)                  |
| Стили       | Tailwind CSS v4, CSS-переменные в `src/styles/globals.css`              |
| UI          | shadcn/ui (Radix UI) — компоненты собраны вручную в `src/components/ui` |
| Анимации    | Framer Motion (`src/components/shared/motion.tsx`)                      |
| Иконки      | Lucide React                                                            |
| Локализация | next-intl 3 (сегмент пути `/[locale]`)                                  |
| Состояние   | Zustand (+ `persist` для избранного и корзины)                          |
| Тема        | next-themes                                                             |
| Формы       | React Hook Form-ready, валидация Zod 4                                  |
| Тесты       | Vitest (юнит) + Playwright (E2E)                                        |
| Линтинг     | ESLint 9 (flat config), Prettier, Husky + lint-staged                   |

## Быстрый старт

```bash
npm install
cp .env.example .env.local   # опционально: ключи API и Sentry
npm run dev                  # http://localhost:3000 → редирект на /ru
```

## Команды

| Команда                            | Что делает                                        |
| ---------------------------------- | ------------------------------------------------- |
| `npm run dev`                      | Dev-сервер с HMR                                  |
| `npm run build`                    | Статический экспорт → `out/` (режим по умолчанию) |
| `NEXT_OUTPUT=server npm run build` | Серверная сборка → `.next`                        |
| `NEXT_OUTPUT=server npm run start` | Запуск собранного серверного приложения           |
| `npm run typecheck`                | `tsc --noEmit`                                    |
| `npm run lint` / `lint:fix`        | ESLint                                            |
| `npm run format` / `format:check`  | Prettier                                          |
| `npm test`                         | Юнит-тесты (Vitest)                               |
| `npm run test:e2e`                 | E2E-тесты (Playwright, собирает приложение сама)  |
| `npm run assets`                   | Перегенерация плейсхолдеров и иконок в `public/`  |

## Режимы сборки

**По умолчанию — статический экспорт.** Если `NEXT_OUTPUT` не задан или равен
`export`, `next.config.ts` включает `output: 'export'`: каталог `out/` обязателен
для Cloudflare Pages, GitHub Pages и любого статического хостинга. Серверные
режимы включаются явно:

| `NEXT_OUTPUT`           | Результат                              | Куда деплоить                                             |
| ----------------------- | -------------------------------------- | --------------------------------------------------------- |
| `export` (по умолчанию) | Полностью статический экспорт в `out/` | Cloudflare Pages, GitHub Pages, любой статический хостинг |
| `server`                | Обычный Next.js-сервер, ISR            | Vercel, Netlify, VPS                                      |
| `standalone`            | `output: 'standalone'`                 | Docker / VPS (запуск `node .next/standalone/server.js`)   |

```bash
npm run build                                   # статический экспорт → out/
NEXT_OUTPUT=server npm run build                # серверный режим → .next
NEXT_OUTPUT=standalone npm run build            # Docker → .next/standalone
NEXT_OUTPUT=export NEXT_BASE_PATH=/MacFlowSite NEXT_ASSET_PREFIX=/MacFlowSite npm run build
```

В режиме `export`:

- `images.unoptimized` включён автоматически (нет image-сервера);
- серверные редиректы недоступны — корень `/` закрывает `public/index.html`
  (мета-редирект + JS на `/ru`); `scripts/postbuild.mjs` перезаписывает его
  с учётом `NEXT_BASE_PATH`;
- `next.config.ts` → `headers()` не применяются — для статических хостингов
  используйте `public/_headers` (Netlify / Cloudflare Pages);
- `next-intl` и `searchParams` работают: на странице каталога `searchParams`
  читается только в серверном режиме, в экспорте — уже в браузере.

## Закрытый режим (Basic Auth)

На время разработки и тестирования весь сайт можно закрыть одним логином и
паролем. Защита серверная, через HTTP Basic Authentication; в браузере
появляется системное окно ввода учётных данных.

Переменные окружения (только серверные, без `NEXT_PUBLIC_`):

```dotenv
SITE_ACCESS_ENABLED=true
SITE_ACCESS_USERNAME=your-login
SITE_ACCESS_PASSWORD=your-long-password
```

- `SITE_ACCESS_ENABLED=true` — закрыты все страницы, локали (`/ru`, `/en`),
  вложенные маршруты, API, медиа и загрузки;
- `SITE_ACCESS_ENABLED=false` — защита полностью выключена, сайт работает
  в обычном режиме;
- если переменная не задана или пустая, защита выключена (явное включение);
- если защита включена, а логин или пароль пустые, сервер отвечает `503`
  и не пускает никого. Значений по умолчанию нет.

Практические команды:

```bash
# локальная разработка без пароля
npm run dev

# серверный режим с защитой (VPS/standalone)
SITE_ACCESS_ENABLED=true \
SITE_ACCESS_USERNAME=test \
SITE_ACCESS_PASSWORD='long-test-password' \
NEXT_OUTPUT=server npm run build
SITE_ACCESS_ENABLED=true \
SITE_ACCESS_USERNAME=test \
SITE_ACCESS_PASSWORD='long-test-password' \
NEXT_OUTPUT=server npm run start

# проверка: без пароля 401, с паролем 200
curl -i http://127.0.0.1:3000/ru
curl -i -u test:'long-test-password' http://127.0.0.1:3000/ru
```

**Статический экспорт.** Middleware Next.js не выполняется в `out/`, поэтому
для статического хостинга защиту должен обеспечивать сервер перед раздачей
файлов. Готовый шаблон Nginx: `deploy/nginx/macflow-site.conf.example`
(Basic Auth на весь `location /`, включая API и медиа). Для Cloudflare Pages
аналогично используется Cloudflare Access. Не включайте Nginx Basic Auth и
middleware с разными паролями одновременно — браузер может запросить пароль
дважды; либо используйте одинаковые учётные данные, либо один слой.

В закрытом режиме дополнительно:

- `robots.txt` возвращает `Disallow: /`;
- карта сайта пустая;
- страницы и ответы получают `X-Robots-Tag: noindex, nofollow, noarchive`;
- закрытые ответы не кэшируются (`Cache-Control: private, no-store`), чтобы
  общий CDN/прокси не отдал страницу без авторизации;
- для статического экспорта `scripts/postbuild.mjs` добавляет эти заголовки
  в `out/_headers`.

После запуска сайта достаточно выставить `SITE_ACCESS_ENABLED=false` (и
пересобрать/перезапустить приложение), чтобы вернуть обычный публичный режим
и индексацию. Код и маршруты при этом не меняются.

## API и кэширование

Route Handlers лежат в `src/app/api/**/route.server.ts`. Расширение `.server.ts`
включено в `pageExtensions` только для серверных сборок, поэтому в статический
экспорт каталог `/api/**` не попадает (в браузере данные берутся из моков).

| Endpoint                            | Кэш                                           |
| ----------------------------------- | --------------------------------------------- |
| `GET /api/wallpapers`               | `s-maxage=60, stale-while-revalidate=300`     |
| `GET /api/wallpapers/featured`      | `s-maxage=60, stale-while-revalidate=300`     |
| `GET /api/wallpapers/:slug`         | `s-maxage=60, stale-while-revalidate=300`     |
| `GET /api/wallpapers/:slug/similar` | `s-maxage=60, stale-while-revalidate=300`     |
| `GET /api/categories`               | `s-maxage=3600, stale-while-revalidate=86400` |
| `GET /api/auth/me`                  | `private, no-store`                           |
| `POST /api/auth/sign-in`            | `private, no-store`                           |
| `POST /api/payments/create`         | `private, no-store`                           |

- Каталог и категории кэшируются через `unstable_cache` с тегами
  `wallpapers`, `wallpapers:list`, `wallpapers:featured`, `categories`
  и in-memory L1-слоем (`src/lib/cache`).
- Rate Limiting — in-memory, 60 запросов/мин на IP и endpoint; для входа и
  создания платежа — 10/мин. При превышении возвращается `429` с `Retry-After`.
  Для нескольких инстансов нужен общий счётчик (Redis) или `limit_req` в nginx.
- Медиа отдаётся с CDN/S3, если задан `NEXT_PUBLIC_CDN_BASE_URL` или
  `NEXT_PUBLIC_S3_BASE_URL`; иначе используются локальные плейсхолдеры.
- Создание платежей сериализовано очередью (`src/lib/queue`), при переполнении
  возвращается `503` с `Retry-After: 5`.

## Структура

```
src/
  app/
    [locale]/          — все страницы (локаль в сегменте пути)
    global-not-found.tsx — 404 для маршрутов вне локалей (рендерится без layout)
    robots.ts, sitemap.ts
  components/
    ui/                — shadcn/ui-примитивы
    layout/, home/, wallpaper/, faq/, support/, account/, admin/, legal/, shared/, onboarding/
  config/site.ts       — единый конфиг: цены, навигация, API, S3/CDN, легал
  data/mock/           — демо-данные (обои, категории, пользователи, покупки)
  data/legal/          — тексты legal-документов (RU/EN)
  i18n/                — routing, request, navigation
  lib/
    api/               — клиент API (мок-режим, реальный режим — за флагом)
    catalog/filters.ts — чистая логика фильтров/сортировки/пагинации
    seo/               — metadata и JSON-LD
    store/, hooks/, utils/
  messages/            — ru.json, en.json
  styles/              — theme.ts, fonts.ts, animations.ts, wallspace.css
  types/               — доменные типы
wallpapers/            — исходники медиа (gallery, hero, lock-screen, demo, posters)
scripts/               — sync-media, экспорт текстов, генерация демо-медиа/плейсхолдеров, postbuild
tests/                 — unit/ и e2e/
```

## Медиа

Файлы кладутся в `wallpapers/<секция>/{image,video}/`:

- `gallery/` — обои для бегущей галереи, статистики и блока с ноутбуком
- `hero/` — интерактивный экран блокировки в hero: фото и видео становятся папками на рабочем столе
- `lock-screen/` — отдельный блок «Экран блокировки»
- `demo/` — блок «Watch it in action»
- `posters/` — постеры для видео (имя файла = имя видео)

Секции независимы: пустая папка не подставляет медиа из других разделов.
Галерея использует только `gallery/`, hero — только `hero/`.

`npm run media` (автоматически в `predev` и `prebuild`) копирует их в
`public/media/` и обновляет `src/generated/media-manifest.json`.
`public/media/` не коммитится — генерируется при каждой сборке.
Подробная инструкция — в `wallpapers/README.md`.

## Локализация

- Локали: `ru` (по умолчанию) и `en`, префикс в URL всегда: `/ru/...`, `/en/...`.
- Локаль лежит в сегменте пути, поэтому маршрутизация работает и на сервере,
  и в статическом экспорте. `src/middleware.ts` используется только для
  временной Basic Auth-защиты и не занимается локалями.
- Все пользовательские строки — в `src/messages/*.json`; UI не должен содержать «сырых» строк.
- `npm run copy:export` собирает всю текстовку страниц и legal-документы
  в `~/Desktop/MacFlow-тексты.txt` для редактирования.
- Ссылки внутри приложения — только через `Link` из `@/i18n/navigation`,
  иначе потеряется префикс локали.

## Демо-режим

Сейчас сайт работает на моках (`src/data/mock`). Переключение на реальный API —
в `src/lib/api/*` (флаги `siteConfig.API.mode`). Ключевые заглушки:
корзина, оплата, личный кабинет, админка (вход по паролю `ADMIN_PASSWORD`,
в статическом экспорте — через SHA-256-хеш на клиенте).

## Цены

Заданы в `src/config/site.ts` → `pricing` (в рублях):
пробный период 24 ч, пожизненный доступ 890 ₽, год 490 ₽,
скидка на Premium во время пробного периода 690 ₽ (−22%).

## Деплой

**Cloudflare Pages** (основная цель):

- Build command: `npm run build`, Output directory: `out`, Node.js: 20+.
  (По умолчанию Cloudflare подставляет `npx next build` — он тоже даёт `out/`,
  но без `postbuild`; рекомендуется именно `npm run build`.)
- Переменные окружения оставьте пустыми — статический экспорт включён в коде.
- Заголовки безопасности — из `public/_headers`, корень `/` редиректит
  `public/index.html` на `/ru`.
- Свой домен: Cloudflare → DNS → Custom domain.

- **Vercel**: Framework Preset = Next.js, env `NEXT_OUTPUT=server`. Build → `npm run build`.
- **Netlify**: `netlify.toml` уже в репозитории (build `npm run build`, publish `.next`,
  заголовки и редиректы). Env: `NEXT_OUTPUT=server`.
- **Docker / VPS**: `NEXT_OUTPUT=standalone npm run build`, затем
  `node .next/standalone/server.js` (не забудьте скопировать `.next/static` и `public`).
- **GitHub Pages**: `NEXT_OUTPUT=export NEXT_BASE_PATH=/<repo> NEXT_ASSET_PREFIX=/<repo> npm run build`,
  публиковать содержимое `out/`.

Проверка перед деплоем:

```bash
npm run lint && npm run typecheck && npm test && npm run build
npm run test:e2e          # Playwright: собирает и поднимает приложение сама
```

## Лицензия и контент

Сторонний контент в сайт не переносится: демо-изображения — собственные
SVG-плейсхолдеры, сгенерированные скриптом `npm run assets`.
