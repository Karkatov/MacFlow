/**
 * Единый конфиг проекта.
 *
 * Здесь собраны все «переключатели» реальной инфраструктуры. Чтобы подключить
 * боевой бэкенд — достаточно поменять значения ниже (или соответствующие
 * переменные окружения), код трогать не нужно.
 *
 * ВАЖНО: секреты (ключи платёжных систем, пароль админки) здесь НЕ хранятся.
 * Читаются они на сервере из process.env — см. .env.example.
 */

/** Режим работы сайта: моки или реальный API. */
export const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== 'false';

/** Платёжный провайдер на сервере. Сайт не выбирает его сам: ссылку оплаты возвращает API. */
export type PaymentProvider = 'sandbox' | 'robokassa';

/**
 * Неизвестное значение окружения не должно выглядеть как подключённый провайдер.
 * Информация нужна только для интерфейса: реальный выбор делает бэкенд.
 */
export function resolvePaymentProvider(value: string | undefined): PaymentProvider {
  return value === 'robokassa' ? 'robokassa' : 'sandbox';
}

const paymentProvider = resolvePaymentProvider(process.env.NEXT_PUBLIC_PAYMENT_PROVIDER);

export const siteConfig = {
  name: 'MacFlow',
  tagline: 'Живые обои для macOS',
  domain: 'macflow.app',
  locale: 'ru-RU',
  defaultLocale: 'ru',
  supportedLocales: ['ru', 'en'] as const,

  // ─── Данные и инфраструктура ───────────────────────────────
  USE_MOCK_DATA,
  /** TODO: подключить API (бэкенд MacFlow). Пусто = работаем на моках. */
  API_BASE_URL:
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:8000' : ''),
  /** TODO: подключить S3 (Timeweb). Путь: {S3_BASE_URL}/wallpapers/{id}.mp4 */
  S3_BASE_URL: process.env.NEXT_PUBLIC_S3_BASE_URL ?? '',
  /** TODO: подключить CDN перед S3. */
  CDN_BASE_URL: process.env.NEXT_PUBLIC_CDN_BASE_URL ?? '',
  PAYMENT_PROVIDER: paymentProvider,
  AUTH_ENABLED: false,
  ADMIN_ENABLED: true,

  // ─── Аналитика (код выключен, см. components/analytics) ───
  ANALYTICS: {
    YM_ID: process.env.NEXT_PUBLIC_YM_ID ?? '',
    GA_ID: process.env.NEXT_PUBLIC_GA_ID ?? '',
  },

  // ─── Соцсети (заглушки) ────────────────────────────────────
  SOCIAL: {
    telegram: '#',
    vk: '#',
    github: '#',
  },

  // ─── Контакты ──────────────────────────────────────────────
  // support@macflow.ru — адрес из юридического комплекта v0.6.
  // ПОДТВЕРДИТЬ, что ящик создан и работает, до публикации.
  CONTACTS: {
    email: 'support@macflow.ru',
    /** Telegram не подтверждён — не публикуем ссылку, пока аккаунт не создан. */
    telegram: '',
  },

  // ─── Реквизиты продавца ────────────────────────────────────
  // Продавец — физическое лицо на НПД. ИНН и адрес нельзя придумывать:
  // они приходят из окружения при сборке. Пока переменные не заданы,
  // документы и футер честно пишут, что реквизиты будут опубликованы до
  // начала продаж, а не показывают вымышленные значения.
  LEGAL: {
    seller: (process.env.NEXT_PUBLIC_LEGAL_SELLER ?? 'Александр Каркатов').trim(),
    status: 'физическое лицо, применяющее НПД',
    inn: (process.env.NEXT_PUBLIC_LEGAL_INN ?? '').trim(),
    address: (process.env.NEXT_PUBLIC_LEGAL_ADDRESS ?? '').trim(),
    email: (process.env.NEXT_PUBLIC_LEGAL_EMAIL ?? 'support@macflow.ru').trim(),
    domain: (process.env.NEXT_PUBLIC_LEGAL_DOMAIN ?? 'macflow.app').trim(),
    /** Реквизиты заполнены и подтверждены (ИНН + адрес). */
    verified: Boolean(
      (process.env.NEXT_PUBLIC_LEGAL_INN ?? '').trim() &&
      (process.env.NEXT_PUBLIC_LEGAL_ADDRESS ?? '').trim(),
    ),
  },

  // ─── Приложение ────────────────────────────────────────────
  APP: {
    name: 'MacFlow',
    bundleId: 'com.macflow.app',
    version: '1.0.0',
    /** Package.swift: .macOS(.v26) — приложение требует macOS 26 (Tahoe). */
    minMacOS: '26.0',
    minMacOSAdvanced: '26.0',
    /** Сборка DMG ещё не опубликована. Кнопки скачивания должны быть честно отключены. */
    downloadAvailable: false,
    downloadUrl: '/download/MacFlow.dmg',
    downloadUrlUniversal: '/download/MacFlow-universal.dmg',
  },
} as const;

/**
 * Реальный бэкенд подключён только когда задан его адрес и выключены моки.
 * Используется как единый признак доступности для фетчера, каталога и покупок.
 */
export const BACKEND_AVAILABLE = Boolean(siteConfig.API_BASE_URL) && !siteConfig.USE_MOCK_DATA;

/** Полный URL сайта с учётом домена из конфига. */
export function absoluteUrl(path: string, domain: string = siteConfig.domain): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `https://${domain}${clean}`;
}

/** URL файла обоев. Логика пути заложена заранее, чтобы позже просто заполнить S3/CDN. */
export function mediaUrl(
  kind: 'wallpapers' | 'posters' | 'previews',
  id: string,
  extension: string,
): string {
  const base = siteConfig.CDN_BASE_URL || siteConfig.S3_BASE_URL;
  if (!base) return '';
  return `${base.replace(/\/$/, '')}/${kind}/${id}.${extension}`;
}

/**
 * URL любого медиа-ассета: CDN, если он настроен, иначе локальный путь.
 *
 * Абсолютные URL и data-URI возвращаются без изменений. Используется для
 * постеров, аватарок и скриншотов, чтобы VPS не раздавал медиафайлы сам.
 */
export function cdnUrl(path: string): string {
  if (!path) return path;
  if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(path) || path.startsWith('data:')) return path;

  const base = siteConfig.CDN_BASE_URL || siteConfig.S3_BASE_URL;
  if (!base) return path.startsWith('/') ? path : `/${path}`;

  return `${base.replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`;
}

/** Навигация в шапке сайта. */
export const navLinks = [
  { href: '/', labelKey: 'home' },
  { href: '/pricing', labelKey: 'pricing' },
  { href: '/packs', labelKey: 'packs' },
  { href: '/about', labelKey: 'about' },
  { href: '/faq', labelKey: 'faq' },
  { href: '/support', labelKey: 'support' },
] as const;

/** Цены. Все значения — в рублях, форматирование — Intl.NumberFormat('ru-RU'). */
export const pricing = {
  /** Локальный Trial: 24 часа по реальному времени. */
  trialHours: 24,
  lifetime: 890,
  yearly: 490,
  /**
   * Специальное предложение: 690 ₽ за бессрочный Premium.
   * Результат покупки — та же бессрочная лицензия, что и за 890 ₽.
   */
  special: 690,
  /** Один цифровой пак. Состав и права на материалы требуют проверки. */
  pack: 99,
} as const;

/**
 * Покупка доступна только при подключённом бэкенде.
 *
 * Сайт создаёт заказы через `/api/orders`, а ссылку на оплату (sandbox или
 * Robokassa) возвращает сервер. В режиме моков или без адреса API покупка
 * честно недоступна — кнопка открывает диалог с объяснением, а не фиктивную
 * оплату.
 */
export const PURCHASES_AVAILABLE = BACKEND_AVAILABLE;

/**
 * Необязательные cookie-технологии.
 *
 * Пока аналитика не настроена (ID пустые), баннер согласия не показывается:
 * запускать необязательные скрипты нечего. Настройки cookie при этом всегда
 * доступны из футера.
 */
export const optionalCookiesConfigured = Boolean(
  siteConfig.ANALYTICS.YM_ID || siteConfig.ANALYTICS.GA_ID,
);

/** Количество активов на одной странице каталога. */
export const PAGE_SIZE = 12;

/**
 * Реквизиты продавца для юридических документов.
 *
 * Если ИНН и адрес не заданы через окружение, документ не подставляет
 * вымышленные значения и не показывает сырые `[УКАЗАТЬ ...]`: он прямо
 * сообщает, что реквизиты будут опубликованы до начала продаж.
 */
export function legalRequisitesText(locale: 'ru' | 'en'): string {
  const { inn, address, domain, verified } = siteConfig.LEGAL;
  if (!verified) {
    return locale === 'en'
      ? 'Seller details (INN and address for legally significant communications) will be published after verification, before sales begin. This is a working draft.'
      : 'Реквизиты продавца (ИНН и адрес для юридически значимых сообщений) будут опубликованы после проверки — до начала продаж. Это рабочая редакция документа.';
  }
  return locale === 'en'
    ? `INN: ${inn}. Address for legally significant communications: ${address}. Domain: ${domain}.`
    : `ИНН: ${inn}. Адрес для юридически значимых сообщений: ${address}. Домен: ${domain}.`;
}

/** Строка «продавец/оператор» для подвала юридических страниц. */
export function legalOperatorText(locale: 'ru' | 'en'): string {
  const { seller, status, verified } = siteConfig.LEGAL;
  if (locale === 'en') {
    return verified
      ? `${seller}, ${status}.`
      : `${seller}, ${status}. Seller details are published before sales begin.`;
  }
  return verified
    ? `${seller}, ${status}.`
    : `${seller}, ${status}. Реквизиты публикуются до начала продаж.`;
}
