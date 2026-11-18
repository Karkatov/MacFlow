import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, type Locale } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo/metadata';
import { AdminPanel } from '@/components/admin/admin-panel';
import { Reveal } from '@/components/shared/motion';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin' });

  return buildMetadata({
    title: t('title'),
    description: t('subtitle'),
    path: '/admin',
    locale,
    noIndex: true,
  });
}

export default async function AdminPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('admin');
  // Сайт никогда не проверяет пароль и не публикует его хеш: админка —
  // отдельное приложение на сервере (HTTP Basic Auth + CSRF). Здесь только
  // ссылка на неё, адрес задаётся при сборке.
  const adminUrl = (process.env.NEXT_PUBLIC_ADMIN_URL ?? '').trim();

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
      <Reveal>
        <header className="max-w-2xl">
          <h1 className="text-foreground text-display-md">{t('title')}</h1>
          <p className="text-muted-foreground mt-3 text-base leading-relaxed text-pretty">
            {t('subtitle')}
          </p>
        </header>
      </Reveal>

      <div className="mt-10">
        <AdminPanel adminUrl={adminUrl} />
      </div>
    </div>
  );
}
