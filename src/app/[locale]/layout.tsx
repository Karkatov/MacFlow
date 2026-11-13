import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { ThemeProvider } from 'next-themes';
import { isValidLocale, routing } from '@/i18n/routing';
import { defaultMetadata } from '@/lib/seo/metadata';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/toaster';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { CookieConsent } from '@/components/consent/cookie-consent';
import { OnboardingModal } from '@/components/onboarding/onboarding-modal';
import { PageTransition } from '@/components/shared/page-transition';
import { RevealProvider } from '@/components/home/reveal-provider';
import { fontClasses } from '@/styles/fonts';
import '../globals.css';

/**
 * Корневой layout.
 *
 * Локаль лежит в сегменте пути ([locale]), поэтому middleware не нужен —
 * это позволяет одинаково задеплоить сайт на Vercel, Netlify, VPS и
 * собрать полностью статический экспорт для GitHub Pages.
 */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#111113' }],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const base = await defaultMetadata(isValidLocale(locale) ? locale : routing.defaultLocale);

  return {
    ...base,
    alternates: {
      canonical: `${base.alternates?.canonical}`,
      languages: base.alternates?.languages,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  // Включает статическую генерацию страниц с next-intl.
  setRequestLocale(locale);

  const messages = await getMessages();

  return (
    <html lang={locale} className={fontClasses} suppressHydrationWarning>
      <body className="bg-background text-foreground min-h-dvh font-sans antialiased">
        <NextIntlClientProvider locale={locale} messages={messages} timeZone="Europe/Moscow">
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            forcedTheme="dark"
            enableSystem={false}
            disableTransitionOnChange
            storageKey="macflow:theme"
          >
            <TooltipProvider delayDuration={200} skipDelayDuration={300}>
              <div className="relative flex min-h-dvh flex-col">
                <a
                  href="#main"
                  className="focus:bg-background focus:ring-ring sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:px-4 focus:py-2 focus:text-sm focus:ring-2"
                >
                  {await getTranslations('common').then((t) => t('skipToContent'))}
                </a>

                <Header />

                <main id="main" className="flex-1">
                  <RevealProvider />
                  <PageTransition>{children}</PageTransition>
                </main>

                <Footer />
              </div>

              <OnboardingModal />
              <CookieConsent />
              <Toaster />
            </TooltipProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
