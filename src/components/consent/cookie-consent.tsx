'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Cookie } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { optionalCookiesConfigured } from '@/config/site';
import {
  applyOptionalTechnologies,
  OPEN_COOKIE_SETTINGS_EVENT,
  readConsent,
  writeConsent,
  type ConsentChoice,
} from '@/lib/consent';

/**
 * Cookie-баннер и настройки согласия.
 *
 * Баннер показывается только если реально настроены необязательные технологии
 * и пользователь ещё не сделал выбор. Настройки из футера доступны всегда.
 * Необязательные категории по умолчанию выключены и не запускаются до согласия.
 */
export function CookieConsent() {
  const t = useTranslations('cookie');
  const [mounted, setMounted] = useState(false);
  const [choice, setChoice] = useState<ConsentChoice | null>(null);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftAnalytics, setDraftAnalytics] = useState(false);
  const [draftMarketing, setDraftMarketing] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = readConsent();
    setChoice(stored);
    if (stored) {
      applyOptionalTechnologies(stored);
    } else {
      setBannerOpen(true);
    }

    const onOpenSettings = () => {
      const current = readConsent();
      setDraftAnalytics(current?.analytics ?? false);
      setDraftMarketing(current?.marketing ?? false);
      setSettingsOpen(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpenSettings);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpenSettings);
  }, []);

  const persist = useCallback((analytics: boolean, marketing: boolean) => {
    const nextAnalytics = optionalCookiesConfigured ? analytics : false;
    const nextMarketing = optionalCookiesConfigured ? marketing : false;
    const saved = writeConsent({ analytics: nextAnalytics, marketing: nextMarketing });
    setChoice(saved);
    applyOptionalTechnologies(saved);
    setBannerOpen(false);
    setSettingsOpen(false);
  }, []);

  const openCustomize = () => {
    setDraftAnalytics(choice?.analytics ?? false);
    setDraftMarketing(choice?.marketing ?? false);
    setSettingsOpen(true);
  };

  if (!mounted) return null;

  const showBanner = bannerOpen && !choice;

  return (
    <>
      {showBanner && (
        <div
          role="region"
          aria-label={t('title')}
          className="border-border/70 bg-background/95 fixed inset-x-3 bottom-3 z-50 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl sm:inset-x-auto sm:right-5 sm:bottom-5 sm:max-w-md"
        >
          <div className="flex items-start gap-3">
            <span className="bg-brand/10 text-brand-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
              <Cookie className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-foreground text-sm font-semibold">{t('title')}</p>
              <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{t('body')}</p>
              <Link
                href="/legal/privacy"
                className="text-brand-foreground mt-2 inline-block text-xs underline underline-offset-2"
              >
                {t('policyLink')}
              </Link>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="gradient" onClick={() => persist(true, true)}>
              {t('acceptAll')}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => persist(false, false)}>
              {t('rejectOptional')}
            </Button>
            <Button size="sm" variant="ghost" onClick={openCustomize}>
              {t('customize')}
            </Button>
          </div>
        </div>
      )}

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('settingsTitle')}</DialogTitle>
            <DialogDescription>
              {optionalCookiesConfigured ? t('body') : t('noOptional')}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            <div className="border-border/60 rounded-xl border p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-foreground text-sm font-medium">{t('necessaryTitle')}</p>
                  <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                    {t('necessaryBody')}
                  </p>
                </div>
                <span className="text-muted-foreground shrink-0 text-xs">{t('alwaysOn')}</span>
              </div>
            </div>

            <div className="border-border/60 rounded-xl border p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="accent-brand mt-0.5 size-4 shrink-0"
                  checked={draftAnalytics}
                  disabled={!optionalCookiesConfigured}
                  onChange={(event) => setDraftAnalytics(event.target.checked)}
                />
                <span>
                  <span className="text-foreground block text-sm font-medium">
                    {t('analyticsTitle')}
                  </span>
                  <span className="text-muted-foreground mt-1 block text-xs leading-relaxed">
                    {t('analyticsBody')}
                  </span>
                </span>
              </label>
            </div>

            <div className="border-border/60 rounded-xl border p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="accent-brand mt-0.5 size-4 shrink-0"
                  checked={draftMarketing}
                  disabled={!optionalCookiesConfigured}
                  onChange={(event) => setDraftMarketing(event.target.checked)}
                />
                <span>
                  <span className="text-foreground block text-sm font-medium">
                    {t('marketingTitle')}
                  </span>
                  <span className="text-muted-foreground mt-1 block text-xs leading-relaxed">
                    {t('marketingBody')}
                  </span>
                </span>
              </label>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/legal/privacy"
              className="text-muted-foreground hover:text-foreground text-xs underline underline-offset-2"
            >
              {t('policyLink')}
            </Link>
            <Button variant="gradient" onClick={() => persist(draftAnalytics, draftMarketing)}>
              {t('save')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
