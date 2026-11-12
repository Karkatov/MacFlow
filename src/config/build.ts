/**
 * Режим сборки приложения.
 *
 * Статический экспорт включён по умолчанию: Cloudflare Pages и другие
 * статические хостинги не всегда передают переменные окружения в процесс
 * сборки, а каталог `out/` там обязателен. Поэтому режим определяется так:
 *
 *   NEXT_OUTPUT=server      → обычный Next.js-сервер (Vercel, Netlify, VPS)
 *   NEXT_OUTPUT=standalone  → output: 'standalone' (Docker)
 *   всё остальное / пусто   → статический экспорт в `out/`
 *
 * Исключение — `next dev`: в разработке по умолчанию используется серверный
 * режим, иначе Next.js ругается на middleware, несовместимый с `output: export`.
 * На продакшен-сборку это не влияет: без NEXT_OUTPUT она остаётся статической.
 *
 * Модуль используется и в `next.config.ts`, и в коде страниц — чтобы
 * обе части всегда считали режим одинаково.
 */

export type BuildMode = 'export' | 'server' | 'standalone';

/** Определяет режим сборки по значению NEXT_OUTPUT. */
export function resolveBuildMode(
  value: string | undefined = process.env.NEXT_OUTPUT,
  nodeEnv: string | undefined = process.env.NODE_ENV,
): BuildMode {
  const mode = (value ?? '').trim().toLowerCase();

  if (mode === 'server') return 'server';
  if (mode === 'standalone') return 'standalone';

  // В dev статический экспорт не нужен, а middleware требует серверный режим.
  if (mode.length === 0 && nodeEnv === 'development') return 'server';

  return 'export';
}

/** Текущий режим сборки. */
export const buildMode: BuildMode = resolveBuildMode();

/** Статический экспорт — режим по умолчанию. */
export const isStaticExport: boolean = buildMode === 'export';

/** Серверный режим (Next.js-сервер / standalone). */
export const isServerMode: boolean = !isStaticExport;
