'use client';

import { Clock3 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

/**
 * Кнопка покупки до подключения оплаты.
 *
 * Сайт и приложение честно показывают «Скоро»: кнопка отключена, не открывает
 * платёжную страницу, не добавляет товар в корзину и не имитирует успех.
 * Когда появится провайдер и серверная активация, здесь будет реальный вызов
 * создания платежа.
 */
export function BuyButton({
  className,
  variant = 'gradient',
  size = 'default',
}: {
  className?: string;
  variant?: 'gradient' | 'outline' | 'default';
  size?: 'sm' | 'default' | 'lg';
}) {
  const t = useTranslations('pricing');

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled
      aria-disabled="true"
      title={t('soonBody')}
      className={cn('cursor-not-allowed gap-2', className)}
    >
      <Clock3 className="size-4" aria-hidden="true" />
      {t('soon')}
    </Button>
  );
}
