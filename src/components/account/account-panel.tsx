import { getTranslations } from 'next-intl/server';
import { Clock3, Download, KeyRound, Mail, Receipt } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { Badge } from '@/components/ui/badge';
import { Reveal } from '@/components/shared/motion';

/**
 * Личный кабинет до подключения серверной авторизации.
 *
 * Место в интерфейсе сохранено, но вход, история покупок и лицензии честно
 * обозначены как недоступные. Никакого фиктивного входа по email и
 * демонстрационных покупок здесь нет.
 */
export async function AccountPanel() {
  const t = await getTranslations('account');

  const sections = [
    { icon: Receipt, title: t('purchases'), body: t('purchasesSoon') },
    { icon: Download, title: t('downloads'), body: t('downloadsSoon') },
    { icon: KeyRound, title: t('license'), body: t('licenseSoon') },
  ];

  return (
    <div className="space-y-6">
      <Reveal direction="scale">
        <div className="border-brand/25 bg-brand/6 rounded-3xl border p-6 backdrop-blur-xl sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <span className="bg-brand/15 text-brand-foreground inline-flex size-11 items-center justify-center rounded-xl">
                <Clock3 className="size-5" aria-hidden="true" />
              </span>
              <h2 className="text-foreground mt-4 text-xl font-semibold tracking-tight">
                {t('unavailableTitle')}
              </h2>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                {t('unavailableBody')}
              </p>
            </div>

            <Badge variant="brand" className="w-fit shrink-0">
              {t('soon')}
            </Badge>
          </div>

          <a
            href={`mailto:${siteConfig.CONTACTS.email}`}
            className="text-brand-foreground mt-5 inline-flex items-center gap-2 text-sm underline-offset-4 hover:underline"
          >
            <Mail className="size-4" aria-hidden="true" />
            {siteConfig.CONTACTS.email}
          </a>
        </div>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-3">
        {sections.map((section, index) => (
          <Reveal key={section.title} delay={0.06 * index} direction="right">
            <section className="border-border/60 bg-card/40 flex h-full flex-col rounded-2xl border p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between gap-3">
                <span className="bg-secondary/60 text-foreground flex size-9 items-center justify-center rounded-lg">
                  <section.icon className="size-4" aria-hidden="true" />
                </span>
                <Badge variant="outline">{t('soon')}</Badge>
              </div>

              <h3 className="text-foreground mt-4 text-sm font-semibold">{section.title}</h3>
              <p className="text-muted-foreground mt-1 text-sm leading-relaxed">{section.body}</p>
            </section>
          </Reveal>
        ))}
      </div>

      <Reveal direction="left">
        <p className="border-border/60 bg-card/30 text-muted-foreground rounded-2xl border px-5 py-4 text-sm leading-relaxed">
          {t('supportHint')}
        </p>
      </Reveal>
    </div>
  );
}
