import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, type Locale } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo/metadata';
import { siteConfig } from '@/config/site';
import { PackDetail } from '@/components/packs/pack-detail';

/**
 * Статический экспорт не умеет генерировать динамические маршруты по
 * запросу, поэтому список id берём у API на этапе сборки. Если API
 * недоступен, заранее создаём страницы для первых 32 паков — этого
 * достаточно для локального запуска и типового каталога.
 */
export async function generateStaticParams() {
  const ids = new Set<number>();
  const base = siteConfig.API_BASE_URL.replace(/\/$/, '');

  if (base) {
    try {
      const response = await fetch(`${base}/api/packs`, { cache: 'no-store' });
      if (response.ok) {
        const packs = (await response.json()) as Array<{ id: number }>;
        for (const pack of packs) {
          if (typeof pack.id === 'number') ids.add(pack.id);
        }
      }
    } catch {
      // API недоступен — используем резервный диапазон ниже.
    }
  }

  if (ids.size === 0) {
    for (let id = 1; id <= 32; id += 1) ids.add(id);
  }

  return routing.locales.flatMap((locale) =>
    Array.from(ids).map((id) => ({ locale, id: String(id) })),
  );
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; id: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'packs' });

  return buildMetadata({
    title: t('detailMetaTitle'),
    description: t('detailMetaDescription'),
    path: '/packs',
    locale,
  });
}

export default async function PackPage({
  params,
}: {
  params: Promise<{ locale: Locale; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-10 pb-16 sm:px-6">
      <PackDetail id={id} />
    </div>
  );
}
