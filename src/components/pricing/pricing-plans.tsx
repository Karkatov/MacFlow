'use client';

import { Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { BuyButton } from '@/components/wallpaper/buy-button';
import { StaggerGroup, StaggerItem } from '@/components/shared/motion';
import { useLocalTrial } from '@/hooks/use-local-trial';

export type PricingCardPlan = {
  id: string;
  name: string;
  badge: string | null;
  price: string;
  /** Числовая цена в рублях — уходит в заказ. */
  amount: number;
  period: string;
  description: string;
  featured: boolean;
  variant: 'gradient' | 'outline' | 'default';
};

/**
 * Сетка тарифов. Специальное предложение 690 ₽ показывается только при
 * активном локальном Trial; после его окончания остаются два обычных тарифа.
 * Серверная разметка остаётся статической, фильтрация происходит на клиенте.
 */
export function PricingPlans({ plans }: { plans: PricingCardPlan[] }) {
  const trial = useLocalTrial();
  const visiblePlans = plans.filter((plan) => plan.id !== 'special' || trial.active);
  // Если специальное предложение скрыто, акцент переносится на бессрочный
  // тариф — сетка из двух карточек не выглядит «пустой».
  const fallbackFeatured = visiblePlans.some((plan) => plan.featured)
    ? null
    : (visiblePlans.find((plan) => plan.id === 'lifetime')?.id ?? null);

  return (
    <StaggerGroup
      className={`mt-10 grid gap-5 ${
        visiblePlans.length >= 3 ? 'lg:grid-cols-3' : 'lg:mx-auto lg:max-w-4xl lg:grid-cols-2'
      }`}
    >
      {visiblePlans.map((plan) => {
        const featured = plan.featured || plan.id === fallbackFeatured;
        return (
          <StaggerItem
            key={plan.id}
            className="h-full"
            direction={featured ? 'scale' : plan.id === 'yearly' ? 'left' : 'right'}
          >
            <div className="relative h-full">
              {featured && (
                <span
                  aria-hidden="true"
                  className="bg-brand/25 animate-pulse-glow pointer-events-none absolute -inset-2 rounded-[32px] blur-2xl"
                />
              )}

              <div
                className={
                  featured
                    ? 'border-brand/40 from-brand/12 to-card/60 hover:border-brand/60 relative flex h-full flex-col rounded-3xl border bg-gradient-to-b p-7 shadow-[0_30px_90px_-40px_var(--brand-glow-strong)] backdrop-blur-xl transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-1 hover:shadow-[0_36px_100px_-36px_var(--brand-glow-strong)]'
                    : 'border-border/70 bg-card/50 hover:border-brand/45 relative flex h-full flex-col rounded-3xl border p-7 backdrop-blur-xl transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-1 hover:shadow-[0_24px_70px_-32px_var(--brand-glow)]'
                }
              >
                {plan.badge && (
                  <span className="absolute top-5 right-5">
                    <Badge variant="brand">
                      <Sparkles className="size-3" aria-hidden="true" />
                      {plan.badge}
                    </Badge>
                  </span>
                )}

                <h2 className="text-foreground pr-24 text-lg font-semibold tracking-tight">
                  {plan.name}
                </h2>

                <p className="mt-4 flex flex-wrap items-baseline gap-2">
                  <span className="text-foreground text-4xl font-bold tracking-tight">
                    {plan.price}
                  </span>
                  <span className="text-muted-foreground text-sm">{plan.period}</span>
                </p>

                <p className="text-muted-foreground mt-3 flex-1 text-sm leading-relaxed">
                  {plan.description}
                </p>

                <div className="mt-6">
                  <BuyButton
                    product="plan"
                    planId={plan.id}
                    title={plan.name}
                    amount={plan.amount}
                    variant={plan.variant}
                    size="lg"
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </StaggerItem>
        );
      })}
    </StaggerGroup>
  );
}
