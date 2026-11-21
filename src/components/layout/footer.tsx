import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { siteConfig } from '@/config/site';
import { CookieSettingsButton } from '@/components/layout/cookie-settings-button';

/**
 * Подвал: навигация, юридические документы, контакты и настройки cookie.
 */
export function Footer() {
  const t = useTranslations('footer');
  const nav = useTranslations('nav');
  const year = new Date().getFullYear();

  const productLinks = [
    { href: '/pricing', label: nav('pricing') },
    { href: '/packs', label: nav('packs') },
    { href: '/download', label: t('download') },
    { href: '/about', label: nav('about') },
    { href: '/faq', label: nav('faq') },
    { href: '/support', label: nav('support') },
  ];

  const legalLinks = [
    { href: '/legal/privacy', label: t('privacy') },
    { href: '/legal/terms', label: t('terms') },
    { href: '/legal/offer', label: t('offer') },
    { href: '/legal/consent', label: t('consent') },
  ];

  return (
    <footer className="footer-section">
      <div className="footer-inner">
        <div className="footer-divider" />

        <div className="grid gap-10 py-10 md:grid-cols-[minmax(0,1.2fr)_repeat(3,minmax(0,1fr))]">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/macflow-icon.svg"
                alt="MacFlow"
                width={32}
                height={32}
                className="h-8 w-8"
                loading="lazy"
              />
              <span className="text-foreground text-base font-semibold tracking-tight">
                MacFlow
              </span>
            </div>
            <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
              {t('description')}
            </p>
            <p className="text-muted-foreground text-xs leading-relaxed">
              {t('seller')}: {siteConfig.LEGAL.seller}
              {siteConfig.LEGAL.verified ? (
                <>
                  {' · '}
                  {t('inn')}: {siteConfig.LEGAL.inn}
                </>
              ) : null}
            </p>
            <p className="text-muted-foreground text-xs leading-relaxed">
              {siteConfig.LEGAL.verified ? t('requisitesNote') : t('requisitesPending')}
            </p>
          </div>

          <div>
            <p className="text-foreground mb-3 text-xs font-semibold tracking-[0.14em] uppercase">
              {t('product')}
            </p>
            <ul className="space-y-2">
              {productLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-foreground mb-3 text-xs font-semibold tracking-[0.14em] uppercase">
              {t('legalColumn')}
            </p>
            <ul className="space-y-2">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <CookieSettingsButton className="text-muted-foreground hover:text-foreground text-sm transition-colors" />
              </li>
            </ul>
          </div>

          <div>
            <p className="text-foreground mb-3 text-xs font-semibold tracking-[0.14em] uppercase">
              {nav('support')}
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={`mailto:${siteConfig.CONTACTS.email}`}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {siteConfig.CONTACTS.email}
                </a>
              </li>
              <li className="text-muted-foreground">{siteConfig.LEGAL.domain}</li>
            </ul>
          </div>
        </div>

        <div className="footer-divider" />

        <div className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground text-xs leading-relaxed">
            © {year} MacFlow. {t('rights')}
          </p>
          <p className="text-muted-foreground text-xs leading-relaxed">{t('legalNote')}</p>
        </div>
      </div>
    </footer>
  );
}
