import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { isSiteAccessEnabled } from '@/lib/site-access';

/**
 * robots.txt
 *
 * В закрытом режиме сайт полностью закрыт от индексации. После отключения
 * защиты (SITE_ACCESS_ENABLED=false) восстанавливается обычное правило.
 * Также закрываем от индексации личный кабинет и админку.
 */
export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const base = `https://${siteConfig.domain}`;

  if (isSiteAccessEnabled()) {
    return {
      rules: [
        {
          userAgent: '*',
          disallow: '/',
        },
      ],
    };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/account', '/admin'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
