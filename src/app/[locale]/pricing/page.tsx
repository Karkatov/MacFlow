import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Check, Clock3 } from 'lucide-react';
import { routing, type Locale } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { buildMetadata } from '@/lib/seo/metadata';
import { pricing } from '@/config/site';
import { formatPrice } from '@/lib/utils/format';
import { MaskReveal, Reveal } from '@/components/shared/motion';
import { PricingPlans } from '@/components/pricing/pricing-plans';
import { TrialMarker } from '@/components/pricing/trial-marker';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pricing' });

  return buildMetadata({
    title: t('title'),
    description: t('subtitle'),
    path: '/pricing',
    locale,
    keywords: ['MacFlow цена', 'премиум MacFlow', 'macflow price'],
  });
}

export default async function PricingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('pricing');
  const tCommon = await getTranslations('common');
  const tFooter = await getTranslations('footer');

  const featureKeys = [
    'surfaces',
    'scenes',
    'playlists',
    'automations',
    'import',
    'effects',
    'energy',
    'updates',
  ] as const;

  const plans = [
    {
      id: 'yearly',
      name: t('yearly'),
      badge: null,
      price: formatPrice(pricing.yearly),
      amount: pricing.yearly,
      period: t('perYear'),
      description: t('yearlyDescription'),
      featured: false,
      variant: 'outline' as const,
    },
    {
      id: 'special',
      name: t('special'),
      badge: t('specialBadge'),
      price: formatPrice(pricing.special),
      amount: pricing.special,
      period: t('specialPeriod'),
      description: t('specialDescription'),
      featured: true,
      variant: 'gradient' as const,
    },
    {
      id: 'lifetime',
      name: t('lifetime'),
      badge: null,
      price: formatPrice(pricing.lifetime),
      amount: pricing.lifetime,
      period: t('oneTime'),
      description: t('lifetimeDescription'),
      featured: false,
      variant: 'outline' as const,
    },
  ];

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-6 pb-12 sm:px-6 lg:pt-8 lg:pb-16">
      <Reveal className="flex flex-col items-center text-center">
        <h1 className="text-foreground">
          <span className="border-brand/30 bg-brand/10 text-display-md inline-flex rounded-full border px-8 py-3 font-semibold tracking-tight shadow-[0_20px_60px_-30px_var(--brand-glow-strong)] sm:px-10">
            <MaskReveal>{t('title')}</MaskReveal>
          </span>
        </h1>

        <p className="text-muted-foreground text-lead mt-6 max-w-2xl">{t('subtitle')}</p>
      </Reveal>

      {/* Честный статус Trial */}
      <Reveal direction="scale">
        <div className="border-brand/25 bg-brand/8 mt-8 flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-start">
          <span className="bg-brand/15 text-brand-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
            <Clock3 className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-foreground text-sm font-semibold">{t('trialTitle')}</p>
            <p className="text-muted-foreground mt-1 text-sm leading-relaxed">{t('trialBody')}</p>
            <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
              {t('afterTrialNote')}
            </p>
            <TrialMarker />
          </div>
        </div>
      </Reveal>

      {/* Тарифы: 690 ₽ видны только при активном локальном Trial */}
      <PricingPlans plans={plans} />

      {/* Что входит в Premium */}
      <section className="mt-16">
        <h2 className="text-foreground text-display-sm">{t('featuresTitle')}</h2>

        <Reveal direction="right">
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {featureKeys.map((key) => (
              <li key={key} className="flex items-start gap-3">
                <span className="bg-brand/15 text-brand-foreground mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                  <Check className="size-3.5" aria-hidden="true" />
                </span>
                <span className="text-muted-foreground text-sm">{t(`features.${key}`)}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* Сравнение */}
      <section className="mt-16">
        <h2 className="text-foreground text-display-sm">{t('compareTitle')}</h2>

        <Reveal direction="scale">
          <div className="border-border/70 mt-6 overflow-x-auto rounded-2xl border">
            <table className="w-full min-w-[520px] border-collapse text-sm">
              <thead>
                <tr className="bg-card/60 text-left">
                  <th scope="col" className="text-muted-foreground px-4 py-3 font-medium">
                    {tCommon('all')}
                  </th>
                  <th scope="col" className="text-foreground px-4 py-3 font-medium">
                    {t('trialTitle')}
                  </th>
                  <th scope="col" className="text-foreground px-4 py-3 font-medium">
                    {t('comparePremium')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {featureKeys.map((key) => (
                  <tr key={key} className="border-border/60 border-t">
                    <th
                      scope="row"
                      className="text-muted-foreground px-4 py-3 text-left font-normal"
                    >
                      {t(`features.${key}`)}
                    </th>
                    <td className="px-4 py-3">
                      <Check className="text-brand-foreground size-4" aria-hidden="true" />
                    </td>
                    <td className="px-4 py-3">
                      <Check className="text-brand-foreground size-4" aria-hidden="true" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>

        <p className="text-muted-foreground mt-3 text-xs leading-relaxed">{t('compareNote')}</p>
      </section>

      {/* Примечания к тарифам */}
      <Reveal direction="left">
        <div className="border-border/60 bg-card/40 mt-10 space-y-2 rounded-2xl border p-5 text-sm leading-relaxed backdrop-blur-xl">
          <p className="text-muted-foreground">{t('annualNote')}</p>
          <p className="text-muted-foreground">{t('specialNote')}</p>
          <p className="text-muted-foreground">{t('lifetimeNote')}</p>
          <p className="text-muted-foreground">{t('paymentNote')}</p>
          <p className="text-muted-foreground">{t('devicesNote')}</p>
          <p className="text-muted-foreground">
            {t('legalNote')}{' '}
            <Link
              href="/legal/offer"
              className="text-brand-foreground underline underline-offset-2"
            >
              {tFooter('offer')}
            </Link>
            .
          </p>
        </div>
      </Reveal>

      {/* Цифровые паки */}
      <section className="mt-16">
        <h2 className="text-foreground text-display-sm">{t('packsTitle')}</h2>

        <Reveal direction="right">
          <div className="border-border/70 bg-card/50 mt-6 flex flex-col gap-4 rounded-2xl border p-6 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-foreground text-lg font-semibold">{t('packsPrice')}</p>
              <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-relaxed">
                {t('packsBody')}
              </p>
              <p className="text-muted-foreground mt-3 text-xs">{t('packsNote')}</p>
            </div>
            <Link
              href="/packs"
              className="border-brand/40 bg-brand/10 text-brand-foreground hover:bg-brand/15 inline-flex h-11 shrink-0 items-center justify-center rounded-full border px-6 text-sm font-medium transition-colors"
            >
              {t('packsOpen')}
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
