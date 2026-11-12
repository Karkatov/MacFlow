import { NextResponse, type NextRequest } from 'next/server';
import {
  SITE_ACCESS_NOINDEX_HEADER,
  SITE_ACCESS_REALM,
  getSiteAccessConfig,
  isBasicAuthAuthorized,
} from '@/lib/site-access';

/**
 * Временная защита всего сайта HTTP Basic Authentication.
 *
 * Работает в серверном режиме Next.js (`NEXT_OUTPUT=server` / `standalone`).
 * В статическом экспорте middleware не выполняется — там защиту должен
 * обеспечивать Nginx (см. `deploy/nginx/macflow-site.conf.example`) или
 * аналогичный серверный слой.
 *
 * Middleware не трогает `/_next/static`, favicon и robots.txt: это публичные
 * технические файлы без секретов. Все страницы, API, медиа и загрузки закрыты.
 */

let misconfigurationLogged = false;

function withPrivateHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Robots-Tag', SITE_ACCESS_NOINDEX_HEADER);
  // Закрытые ответы нельзя кэшировать на общих CDN/прокси: иначе страница,
  // отданная после ввода пароля, может уйти посетителю без авторизации.
  response.headers.set('Cache-Control', 'private, no-store, no-cache, must-revalidate, max-age=0');
  response.headers.append('Vary', 'Authorization');
  return response;
}

function unauthorizedResponse(): NextResponse {
  const response = new NextResponse('Authentication required', {
    status: 401,
    headers: {
      'WWW-Authenticate': `Basic realm="${SITE_ACCESS_REALM}", charset="UTF-8"`,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });

  return withPrivateHeaders(response);
}

function misconfiguredResponse(): NextResponse {
  if (!misconfigurationLogged) {
    misconfigurationLogged = true;
    console.error(
      '[site-access] SITE_ACCESS_ENABLED=true, но SITE_ACCESS_USERNAME/SITE_ACCESS_PASSWORD не заданы. Доступ закрыт (503).',
    );
  }

  const response = new NextResponse('Site access is enabled but not configured', {
    status: 503,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });

  return withPrivateHeaders(response);
}

export function middleware(request: NextRequest) {
  const config = getSiteAccessConfig();

  if (!config.enabled) {
    return NextResponse.next();
  }

  if (config.misconfigured) {
    return misconfiguredResponse();
  }

  if (isBasicAuthAuthorized(request.headers.get('authorization'), config)) {
    return withPrivateHeaders(NextResponse.next());
  }

  return unauthorizedResponse();
}

export const config = {
  matcher: ['/((?!_next/static|favicon.ico|robots.txt).*)'],
};
