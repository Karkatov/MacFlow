'use client';

import { Clock3, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useLocalTrial } from '@/hooks/use-local-trial';
import { clearLocalTrial, formatTrialRemaining, startLocalTrial } from '@/lib/trial';

/**
 * Локальный маркер Trial на сайте.
 *
 * Приложение хранит настоящий Trial в Keychain и не делится им с сайтом,
 * поэтому здесь честный локальный маркер: пользователь отмечает, что Trial
 * уже идёт. Пока маркер активен, на странице цен доступно предложение 690 ₽.
 * Маркер не выдаёт Premium и не влияет на оплату.
 */
export function TrialMarker() {
  const t = useTranslations('pricing');
  const trial = useLocalTrial();

  if (trial.active) {
    return (
      <div className="border-border/60 bg-card/50 mt-4 flex flex-wrap items-center gap-3 rounded-xl border px-3 py-2 text-xs backdrop-blur-xl">
        <span className="text-brand-foreground inline-flex items-center gap-1.5 font-semibold">
          <Clock3 className="size-3.5" aria-hidden="true" />
          {t('trialActive')}
        </span>
        <span className="text-muted-foreground">
          {t('trialRemaining', { time: formatTrialRemaining(trial.remainingMs) })}
        </span>
        <button
          type="button"
          onClick={clearLocalTrial}
          className="text-muted-foreground hover:text-foreground ml-auto inline-flex items-center gap-1 underline underline-offset-2"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          {t('trialReset')}
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => startLocalTrial()}
      className="border-border/60 bg-card/50 text-muted-foreground hover:border-brand/40 hover:text-foreground mt-4 inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium backdrop-blur-xl transition-colors"
    >
      <Clock3 className="size-3.5" aria-hidden="true" />
      {t('trialMark')}
    </button>
  );
}
