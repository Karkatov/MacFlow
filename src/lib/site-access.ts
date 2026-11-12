/**
 * Временный закрытый доступ к сайту (HTTP Basic Authentication).
 *
 * Модуль серверный: читает `SITE_ACCESS_*` из окружения. Его нельзя
 * импортировать из клиентских компонентов — иначе имена переменных
 * (не значения) попадут в клиентский бандл, а логика защиты станет
 * несерверной.
 *
 * Правила:
 *  - `SITE_ACCESS_ENABLED=true`  — доступ только по логину и паролю;
 *  - `SITE_ACCESS_ENABLED=false` — защита полностью выключена;
 *  - переменная не задана — защита выключена, сайт работает как раньше;
 *  - если защита включена, а логин/пароль пустые — доступ закрывается
 *    ошибкой 503, никаких значений по умолчанию нет.
 */

export const SITE_ACCESS_REALM = 'MacFlow';
export const SITE_ACCESS_NOINDEX_HEADER = 'noindex, nofollow, noarchive';

export interface SiteAccessConfig {
  enabled: boolean;
  username: string;
  password: string;
  /** Защита включена, но учётные данные не заданы. */
  misconfigured: boolean;
}

function parseBoolean(value: string | undefined): boolean {
  return value?.trim().toLowerCase() === 'true';
}

/** Включён ли закрытый режим. Явное включение, без значений по умолчанию. */
export function isSiteAccessEnabled(
  rawValue: string | undefined = process.env.SITE_ACCESS_ENABLED,
): boolean {
  return parseBoolean(rawValue);
}

/** Конфигурация защиты из переменных окружения. */
export function getSiteAccessConfig(env: NodeJS.ProcessEnv = process.env): SiteAccessConfig {
  const enabled = isSiteAccessEnabled(env.SITE_ACCESS_ENABLED);
  const username = env.SITE_ACCESS_USERNAME?.trim() ?? '';
  const password = env.SITE_ACCESS_PASSWORD ?? '';

  return {
    enabled,
    username,
    password,
    misconfigured: enabled && (username.length === 0 || password.length === 0),
  };
}

/**
 * Разбор заголовка `Authorization: Basic ...`.
 *
 * Возвращает `null` для любого некорректного заголовка. Длина ограничена,
 * чтобы огромный заголовок не мог нагрузить декодер.
 */
export function decodeBasicAuthorization(
  header: string | null,
): { username: string; password: string } | null {
  if (!header) return null;

  const match = /^Basic\s+([A-Za-z0-9+/=]+)\s*$/i.exec(header.trim());
  if (!match) return null;

  const encoded = match[1];
  if (!encoded || encoded.length > 4096) return null;

  try {
    const binary = atob(encoded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const decoded = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    const separator = decoded.indexOf(':');

    // В Basic Auth логин не может содержать двоеточие: первый — разделитель.
    if (separator < 0) return null;

    return {
      username: decoded.slice(0, separator),
      password: decoded.slice(separator + 1),
    };
  } catch {
    return null;
  }
}

/**
 * Сравнение строк за постоянное время.
 *
 * Длина строк не секрет (она и так видна в запросе), но содержимое
 * сравнивается без раннего выхода, чтобы не давать тайминг-подсказок.
 */
export function timingSafeEqual(left: string, right: string): boolean {
  const leftBytes = new TextEncoder().encode(left);
  const rightBytes = new TextEncoder().encode(right);

  let difference = leftBytes.length ^ rightBytes.length;
  const length = Math.max(leftBytes.length, rightBytes.length);

  for (let index = 0; index < length; index += 1) {
    difference |= (leftBytes[index] ?? 0) ^ (rightBytes[index] ?? 0);
  }

  return difference === 0;
}

/** Проверка Basic Auth. Оба компонента сравниваются всегда. */
export function isBasicAuthAuthorized(header: string | null, config: SiteAccessConfig): boolean {
  if (!config.enabled || config.misconfigured) return false;

  const credentials = decodeBasicAuthorization(header);
  if (!credentials) return false;

  const usernameMatches = timingSafeEqual(credentials.username, config.username);
  const passwordMatches = timingSafeEqual(credentials.password, config.password);

  return usernameMatches && passwordMatches;
}
