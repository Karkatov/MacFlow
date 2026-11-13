import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Apple, CheckCircle2, Cpu, Download, HardDrive, Info } from 'lucide-react';
import { routing, type Locale } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { buildMetadata } from '@/lib/seo/metadata';
import { siteConfig } from '@/config/site';
import { Button } from '@/components/ui/button';
import { Reveal, StaggerGroup, StaggerItem } from '@/components/shared/motion';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'download' });

  return buildMetadata({
    title: t('title'),
    description: t('subtitle'),
    path: '/download',
    locale,
  });
}

export default async function DownloadPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('download');
  const nav = await getTranslations('nav');

  const requirements = [
    { icon: Apple, label: t('requirementsTitle'), value: t('macos') },
    { icon: Cpu, label: t('chip'), value: t('chip') },
    { icon: HardDrive, label: t('size'), value: t('freeSpace') },
  ];

  const steps = [t('step1'), t('step2'), t('step3')];

  return (
    <div className="mx-auto max-w-[1000px] px-4 py-12 sm:px-6 lg:py-16">
      <Reveal>
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="text-foreground text-display-md">{t('title')}</h1>
          <p className="text-muted-foreground mt-3 text-base leading-relaxed text-pretty">
            {t('subtitle')}
          </p>
          <p className="text-muted-foreground mt-3 text-sm">{t('trust')}</p>
        </header>
      </Reveal>

      {/* Статус сборки */}
      <Reveal direction="scale">
        <div className="border-brand/25 bg-brand/8 mt-10 rounded-3xl border p-6 backdrop-blur-xl sm:p-8">
          <div className="flex items-start gap-4">
            <span className="bg-brand/15 text-brand-foreground flex size-11 shrink-0 items-center justify-center rounded-xl">
              <Info className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-muted-foreground text-xs tracking-[0.14em] uppercase">
                {t('statusTitle')}
              </p>
              <p className="text-foreground mt-1 text-lg font-semibold">{t('unavailable')}</p>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                {t('unavailableBody')}
              </p>
              <p className="text-muted-foreground mt-2 text-xs">{t('statusValue')}</p>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Сборка */}
      <StaggerGroup className="mt-8 grid gap-5">
        <StaggerItem className="h-full" direction="left">
          <div className="border-border/70 bg-card/50 flex h-full flex-col rounded-3xl border p-6 backdrop-blur-xl sm:p-8">
            <span className="bg-brand/10 text-brand-foreground ring-brand/20 flex size-11 items-center justify-center rounded-xl ring-1">
              <Cpu className="size-5" aria-hidden="true" />
            </span>

            <h2 className="text-foreground mt-4 text-base font-semibold">{t('universal')}</h2>
            <p className="text-muted-foreground mt-2 flex-1 text-sm leading-relaxed">
              {t('universalNote')}
            </p>

            <p className="text-muted-foreground mt-4 text-xs">
              {t('version')}: {siteConfig.APP.version} · {t('size')}: {t('sizePending')}
            </p>

            {siteConfig.APP.downloadAvailable ? (
              <Button asChild variant="gradient" size="lg" className="mt-4">
                <a href={siteConfig.APP.downloadUrl} download>
                  <Download className="size-4" aria-hidden="true" />
                  {t('button')}
                </a>
              </Button>
            ) : (
              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="mt-4 cursor-not-allowed"
                disabled
                aria-disabled="true"
                title={t('unavailable')}
              >
                <Download className="size-4" aria-hidden="true" />
                {t('button')}
              </Button>
            )}
          </div>
        </StaggerItem>
      </StaggerGroup>

      {/* Требования */}
      <Reveal direction="left">
        <section className="mt-12">
          <h2 className="text-foreground text-xl font-semibold tracking-tight">
            {t('requirementsTitle')}
          </h2>

          <StaggerGroup className="mt-5 grid gap-3 sm:grid-cols-3">
            {requirements.map((item, i) => (
              <StaggerItem key={item.label + item.value} direction={i % 2 === 0 ? 'left' : 'right'}>
                <li className="border-border/60 bg-card/40 hover:border-brand/35 flex items-center gap-3 rounded-2xl border px-4 py-3 backdrop-blur-xl transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-24px_var(--brand-glow)]">
                  <span className="bg-secondary/60 text-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
                    <item.icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="text-muted-foreground block text-xs tracking-[0.12em] uppercase">
                      {item.label}
                    </span>
                    <span className="text-foreground block truncate text-sm">{item.value}</span>
                  </span>
                </li>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>
      </Reveal>

      {/* Шаги установки */}
      <Reveal direction="right">
        <section className="mt-12">
          <h2 className="text-foreground text-xl font-semibold tracking-tight">
            {t('stepsTitle')}
          </h2>

          <StaggerGroup className="mt-5 space-y-3">
            {steps.map((step, index) => (
              <StaggerItem key={step} direction={index % 2 === 0 ? 'left' : 'right'}>
                <li className="border-border/60 bg-card/40 hover:border-brand/35 flex items-start gap-3 rounded-2xl border px-5 py-4 backdrop-blur-xl transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-24px_var(--brand-glow)]">
                  <span className="bg-gradient-brand-strong flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white">
                    {index + 1}
                  </span>
                  <span className="text-muted-foreground text-sm">{step}</span>
                </li>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>
      </Reveal>

      {/* Что дальше */}
      <Reveal direction="scale">
        <div className="border-brand/25 bg-brand/6 mt-12 rounded-3xl border p-6 text-center backdrop-blur-xl sm:p-8">
          <CheckCircle2 className="text-brand-foreground mx-auto size-8" aria-hidden="true" />
          <h2 className="text-foreground mt-4 text-lg font-semibold">{t('faqTitle')}</h2>
          <p className="text-muted-foreground mx-auto mt-2 max-w-xl text-sm leading-relaxed">
            {t('faqBody')}
          </p>
          <p className="text-muted-foreground mx-auto mt-3 max-w-xl text-sm leading-relaxed">
            {t('supportNote')}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Button asChild variant="gradient">
              <Link href="/support">{t('supportCta')}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/pricing">{nav('pricing')}</Link>
            </Button>
          </div>
          <p className="text-muted-foreground/80 mt-4 text-xs">{t('note')}</p>
        </div>
      </Reveal>
    </div>
  );
}
