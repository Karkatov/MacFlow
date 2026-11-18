'use client';

import { ExternalLink, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/shared/motion';

/**
 * Точка входа в админку.
 *
 * Публичный сайт — статический: пароль и его хеш здесь хранить нельзя,
 * иначе хеш уедет в HTML и его можно будет подобрать офлайн. Настоящая
 * админка живёт на сервере MacFlow (`/admin`), защищена HTTP Basic Auth
 * и CSRF-проверкой Origin. Сайт только ссылается на неё.
 */
export function AdminPanel({ adminUrl }: { adminUrl?: string }) {
  const t = useTranslations('admin');

  return (
    <Reveal direction="scale">
      <div className="border-border/70 bg-card/50 mx-auto max-w-xl rounded-3xl border p-6 backdrop-blur-xl sm:p-8">
        <div className="flex items-center gap-3">
          <span className="bg-brand/10 text-brand-foreground ring-brand/20 flex size-11 items-center justify-center rounded-xl ring-1">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <h2 className="text-foreground text-lg font-semibold tracking-tight">
            {t('serverOnlyTitle')}
          </h2>
        </div>

        <p className="text-muted-foreground mt-4 text-sm leading-relaxed">{t('serverOnlyBody')}</p>

        {adminUrl ? (
          <Button asChild variant="gradient" className="mt-6 w-full">
            <a href={adminUrl} rel="noopener noreferrer">
              <ExternalLink className="size-4" aria-hidden="true" />
              {t('openServerAdmin')}
            </a>
          </Button>
        ) : (
          <p className="border-border/60 bg-secondary/40 text-muted-foreground mt-6 rounded-xl border p-4 text-xs leading-relaxed">
            {t('serverUrlMissing')}
          </p>
        )}
      </div>
    </Reveal>
  );
}
