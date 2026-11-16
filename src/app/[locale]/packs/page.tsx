import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, type Locale } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo/metadata';
import { PacksCatalog } from '@/components/packs/packs-catalog';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'packs' });

  return buildMetadata({
    title: t('metaTitle'),
    description: t('metaDescription'),
    path: '/packs',
    locale,
    keywords: ['MacFlow паки обоев', 'наборы обоев macOS', 'macflow packs'],
  });
}

export default async function PacksPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('packs');

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-10 pb-16 sm:px-6">
      <div className="max-w-3xl">
        <span className="text-brand-foreground bg-brand/10 border-brand/30 inline-flex rounded-full border px-3 py-1 text-xs font-semibold tracking-wide uppercase">
          {t('eyebrow')}
        </span>
        <h1 className="text-foreground mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          {t('title')}
        </h1>
        <p className="text-muted-foreground mt-4 text-base leading-relaxed sm:text-lg">
          {t('subtitle')}
        </p>
      </div>

      <PacksCatalog />
    </div>
  );
}
