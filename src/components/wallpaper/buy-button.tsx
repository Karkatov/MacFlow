'use client';

import { useState } from 'react';
import { CreditCard } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { CheckoutDialog, type CheckoutTarget } from '@/components/checkout/checkout-dialog';
import { cn } from '@/lib/utils/cn';

/**
 * Кнопка покупки тарифа или пака.
 *
 * Открывает диалог с email и реальным заказом: сервер создаёт заказ,
 * пользователь оплачивает его на странице провайдера (локальный эмулятор
 * или Robokassa), а сайт показывает ключ, deep-link в приложение или
 * ссылку на скачивание пака.
 */
export function BuyButton({
  product = 'plan',
  planId,
  packId,
  title,
  amount,
  label,
  className,
  variant = 'gradient',
  size = 'default',
}: {
  product?: 'plan' | 'pack';
  planId?: string;
  packId?: number;
  title: string;
  amount: number;
  label?: string;
  className?: string;
  variant?: 'gradient' | 'outline' | 'default';
  size?: 'sm' | 'default' | 'lg';
}) {
  const t = useTranslations('checkout');
  const [open, setOpen] = useState(false);

  const target: CheckoutTarget = {
    product,
    planId,
    packId,
    title,
    amount,
  };

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={cn('gap-2', className)}
        onClick={() => setOpen(true)}
      >
        <CreditCard className="size-4" aria-hidden="true" />
        {label ?? t('buy')}
      </Button>
      <CheckoutDialog open={open} onOpenChange={setOpen} target={target} />
    </>
  );
}
