# MacFlow Site — отчёт об обновлении

> Дата: 14.11.2026
> Репозиторий: `~/MacFlowSite`
> Базовая точка: коммит `936d9cb` (`feat: закрытый доступ, независимые медиа-секции и обновление медиатеки`)
> Назначение: зафиксировать, что изменено, чем подтверждено, что проверено и какие ограничения остаются.

## 1. Итог одной строкой

Сайт приведён в соответствие с реально реализованными функциями приложения и с рабочей редакцией юридического комплекта v0.6: убраны неподтверждённые обещания, добавлены честные статусы (сборка, оплата, каталог), переписаны юридические документы, добавлены cookie-баннер и раздельные согласия, формы больше не имитируют отправку.

**Важно:** сайт по-прежнему не готов к публичному запуску продаж. Причины — отсутствие backend, платёжного провайдера, DMG-сборки и подтверждённых реквизитов. Это отражено в текстах и в `MACFLOW_LEGAL_OPEN_QUESTIONS.md`.

## 2. Что изменено по областям

### 2.1. Конфиг и факты о продукте

`src/config/site.ts`:

- `CONTACTS.email` → `support@macflow.ru` с пометкой «подтвердить».
- `CONTACTS.telegram` → `''` (аккаунт не подтверждён, ссылка не публикуется).
- `LEGAL`: продавец Александр Каркатов, статус «физическое лицо на НПД», `inn`/`address`/`domain` — понятные placeholders, `verified: false`.
- `APP.minMacOS` и `minMacOSAdvanced` → `26.0` (приложение требует macOS 26 / Tahoe).
- `APP.downloadAvailable` → `false` (DMG не опубликован).
- `pricing.pack` → `99` ₽.
- Новый экспорт `optionalCookiesConfigured` — включает cookie-баннер только при реально настроенной аналитике.

### 2.2. Тексты (RU/EN)

`src/messages/ru.json`, `src/messages/en.json` — переписаны и синхронизированы:

- macOS 26 вместо macOS 15; только Apple Silicon, без обещаний Intel/universal.
- Главная особенность — три поверхности (рабочий стол, Lock Screen, заставка) с честной оговоркой: Lock Screen продолжает текущие обои рабочего стола, отдельного независимого контента нет.
- Возможности: сцены, плейлисты, слайд-шоу (60 с – 24 ч), автоматизации (расписание, приложения, дисплей, батарея), импорт MP4/MOV/M4V и изображений, Bend (6 эффектов, 3 интенсивности), 8 видеофильтров, 10 ambient-звуков, Music Sync через микрофон, энергорежимы.
- Убраны: каталог «1000+ 4K», Homebrew `brew install macflow`, «VideoToolbox вместо CPU», «<1% батареи», обещания «все будущие обновления навсегда», блок отзывов.
- Новые namespace/ключи: `cookie`, `common.required/optional/requiredHint/learnMore`, `support.consent*`, `download.unavailable*`, `pricing.packs*`, `footer.*`, `legal.reviewNotice`, `about.shot*`, `admin.staticNotice`.

### 2.3. Главная страница

- `src/components/home/features-section.tsx` — 8 реальных возможностей с иконками (surfaces, scenes, playlists, automations, import, bend, atmosphere, energy).
- `src/components/home/stats-section.tsx` — 3 поверхности / 6 эффектов Bend / 10 ambient-звуков / 24 ч триала; убраны счётчики медиатеки.
- `src/components/home/lock-screen-hero.tsx` — удалён блок Homebrew и tooltip; остались честные «без подписки» и требования к системе.
- `src/app/[locale]/page.tsx` — удалён `TestimonialsSection`; meta description берётся из `meta.siteDescription`.

### 2.4. Cookie и согласия

Новые файлы:

- `src/lib/consent.ts` — хранение выбора в `localStorage`, версия согласия, `applyOptionalTechnologies()` как единственная точка запуска необязательных скриптов (сейчас пустая, аналитика не настроена).
- `src/components/consent/cookie-consent.tsx` — баннер и диалог настроек.
- `src/components/layout/cookie-settings-button.tsx` — кнопка «Настройки cookie» в футере.

Поведение:

- Кнопки «Принять все», «Отклонить необязательные», «Настроить».
- Технические cookie всегда включены; аналитика и маркетинг — отдельные категории, пустые по умолчанию.
- Необязательные технологии не запускаются до явного выбора.
- Выбор сохраняется и может быть изменён в любой момент из футера.
- Согласие на cookie не объединяется с согласием на ПДн.
- Баннер показывается только если реально настроены необязательные технологии (`optionalCookiesConfigured`); настройки доступны всегда.

Подключено в `src/app/[locale]/layout.tsx`.

### 2.5. Футер

`src/components/layout/footer.tsx`:

- Две группы ссылок без дублей: продукт (цены, скачать, о проекте, FAQ, поддержка) и документы (политика, соглашение, оферта, согласие на ПДн).
- Реквизиты продавца, ИНН-placeholder, email, пометка о необходимости проверки реквизитов.
- Кнопка «Настройки cookie».

### 2.6. Формы

`src/components/support/support-form.tsx`:

- Имя — необязательное, email/тема/сообщение — обязательные, отмечены явно.
- Обязательный пустой чекбокс согласия со ссылками на `/legal/consent` и `/legal/privacy`.
- Вместо фиктивной «успешной отправки» формируется `mailto:support@macflow.ru` с готовым письмом; пользователь сам отправляет его из почтового клиента.

`src/app/[locale]/support/page.tsx` — Telegram показывается только при непустом значении (сейчас скрыт).

### 2.7. Страницы

- `src/app/[locale]/download/page.tsx` — честный статус «сборка готовится», отключённая кнопка, macOS 26, Apple Silicon, без выдуманных размеров и мёртвых DMG-ссылок.
- `src/app/[locale]/pricing/page.tsx` — 8 ключей функций, блок паков 99 ₽, примечания об отсутствии автопродления, бессрочности, оплате, лимите устройств и ссылка на оферту.
- `src/app/[locale]/about/page.tsx` — macOS 26 из `t('macosValue')`, Apple Silicon, подписи скриншотов через `about.shot*`.
- `src/app/[locale]/admin/page.tsx` — при `NEXT_OUTPUT=export` хеш пароля не передаётся, показывается `admin.staticNotice`.

### 2.8. Юридические документы

`src/data/legal/{privacy,terms,offer,consent}.ts` переписаны по v0.6:

- Trial 24 ч с серверной регистрации, нужен интернет.
- Годовой Premium 12 мес., без автопродления.
- Бессрочный Premium — функции текущей основной версии + исправления и совместимость.
- Паки отдельно от Premium, доступны после Premium, ссылка 30 дней, повторная выдача до 12 мес.
- Личная некоммерческая лицензия на паки.
- Отдельные согласия на ПДн и рекламу, без предустановленных галочек.
- Placeholders для ИНН, адреса, домена.
- Пометка о необходимости юридической проверки.

`src/components/legal/legal-document.tsx` показывает `legal.reviewNotice`; `src/app/[locale]/legal/[doc]/page.tsx` добавляет реквизиты и внутренние ссылки на все 4 документа.

**Исправлено в ходе финальной проверки:** раздел 9 русской оферты («Поддержка, претензии и возвраты») был ошибочно на английском — переведён на русский.

### 2.9. SEO и навигация

- `src/app/sitemap.ts` — добавлен `/legal/consent`.
- Метаданные страниц через `buildMetadata`; H1–H3, alt, внутренние ссылки и FAQ сохранены.
- Русская терминология выровнена (рабочий стол, экран блокировки, заставка).

## 3. Результаты проверок

| Проверка           | Команда                             | Результат                         |
| ------------------ | ----------------------------------- | --------------------------------- |
| Типы               | `npm run typecheck`                 | OK                                |
| Линт               | `npm run lint`                      | OK                                |
| Тесты              | `npm test`                          | 46/46 passed                      |
| Статическая сборка | `NEXT_OUTPUT=export npx next build` | OK                                |
| Аудит зависимостей | `npm audit --omit=dev`              | 3 уязвимости (1 high, 2 moderate) |

### 3.1. Проверка `out/`

- Юридические страницы: 8 HTML (`ru`/`en` × privacy, terms, offer, consent) + `.txt`.
- `out/ru/admin.html`, `out/en/admin.html`: 0 вхождений 64-hex (хеш пароля не публикуется).
- Ссылок `href="*.dmg"`: 0.
- Вхождений `brew install`, `hello@macflow`, `VideoToolbox`, `macOS 15`, `Sequoia`, `4K`: 0.
- Каталог `out/api`: отсутствует (статический экспорт без API routes).

### 3.2. Уязвимости

```
3 vulnerabilities (2 moderate, 1 high)

next-intl  <=4.9.1   moderate  (open redirect, prototype pollution)
postcss    <=8.5.22  high      (XSS, arbitrary file read via sourceMappingURL)
next       9.3.4-canary.0 - 16.3.0-preview.10  (тянет уязвимый postcss)
```

Безопасного исправления без breaking-обновлений нет: `npm audit fix --force` предлагает `next@16.4.6` и `next-intl@4.15.1`. Обновление нужно планировать отдельной задачей с регрессией.

## 4. Ограничения и что не проверено

- Визуальная проверка интерфейса не выполнялась: модель не принимает изображения.
- End-to-end сценарии (оплата, активация, выдача пака, trial) невозможны: backend и платёжный провайдер отсутствуют.
- DMG не опубликован: notarization и Gatekeeper не проверены.
- Реальный каталог обоев отсутствует; количество, 4K и эксклюзивность не подтверждены и не заявляются.
- Отдельная независимая настройка контента Lock Screen и заставки в UI не подтверждена; в текстах сказано, что Lock Screen продолжает текущие обои.
- Официальная проверка Постановления КС РФ № 7-П и изменений с 01.10.2026 не выполнена (внешний источник вернул 403) — только юроценка.
- Поведение уже начатого Trial при обрыве интернета требует сверки с кодом и описания в оферте.
- Реквизиты продавца, email, домен и лимит устройств не подтверждены.

## 5. Изменённые и новые файлы

### Изменены

```
src/app/[locale]/about/page.tsx
src/app/[locale]/admin/page.tsx
src/app/[locale]/download/page.tsx
src/app/[locale]/layout.tsx
src/app/[locale]/legal/[doc]/page.tsx
src/app/[locale]/page.tsx
src/app/[locale]/pricing/page.tsx
src/app/[locale]/support/page.tsx
src/app/sitemap.ts
src/components/home/features-section.tsx
src/components/home/lock-screen-hero.tsx
src/components/home/stats-section.tsx
src/components/layout/footer.tsx
src/components/legal/legal-document.tsx
src/components/support/support-form.tsx
src/config/site.ts
src/data/legal/consent.ts
src/data/legal/offer.ts
src/data/legal/privacy.ts
src/data/legal/terms.ts
src/generated/media-manifest.json   (только поле generatedAt при сборке)
src/messages/en.json
src/messages/ru.json
```

### Новые

```
src/components/consent/cookie-consent.tsx
src/components/layout/cookie-settings-button.tsx
src/lib/consent.ts
MACFLOW_FEATURES_VERIFIED.md
MACFLOW_SITE_UPDATE_REPORT.md
MACFLOW_LEGAL_OPEN_QUESTIONS.md
```

## 6. Что сделать перед публикацией

1. Закрыть вопросы из `MACFLOW_LEGAL_OPEN_QUESTIONS.md` и провести юридическую/налоговую проверку.
2. Подтвердить email, домен, ИНН и адрес продавца; убрать `verified: false`.
3. Выбрать и подключить платёжного провайдера; проверить checkout и серверное подтверждение оплаты.
4. Собрать, подписать и нотаризовать DMG; только затем включить `downloadAvailable`.
5. Утвердить лимит устройств и реализовать его в лицензировании.
6. Подключить реальный каталог/API или оставить честный статус.
7. Обновить `next`/`next-intl` и перепроверить регрессию.
