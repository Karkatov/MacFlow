'use client';

import { useTranslations } from 'next-intl';
import { OPEN_COOKIE_SETTINGS_EVENT } from '@/lib/consent';

/**
 * Кнопка «Настройки cookie» в футере.
 *
 * Открывает диалог согласия, смонтированный в layout, через кастомное событие.
 * Доступна всегда, даже если баннер не показывается.
 */
export function CookieSettingsButton({ className }: { className?: string }) {
  const t = useTranslations('footer');

  return (
    <button
      type="button"
      className={className ?? 'footer-info-link'}
      onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))}
    >
      {t('cookieSettings')}
    </button>
  );
}
