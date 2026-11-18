'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import {
  cancelOrder,
  createOrder,
  getOrder,
  ordersAvailable,
  type OrderResponse,
} from '@/lib/api/orders';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatPrice } from '@/lib/utils/format';

export interface CheckoutTarget {
  product: 'plan' | 'pack';
  planId?: string;
  packId?: number;
  title: string;
  amount: number;
}

type Phase = 'form' | 'creating' | 'waiting' | 'paid' | 'canceled' | 'failed' | 'unavailable';

const EMAIL_KEY = 'macflow:checkout-email';
const PENDING_KEY = 'macflow:pending-order';

interface PendingOrder {
  orderId: string;
  accessToken?: string;
  product: 'plan' | 'pack';
  planId?: string;
  packId?: number;
}

function isValidEmail(value: string): boolean {
  const parts = value.trim().toLowerCase().split('@');
  const domain = parts[1];
  return parts.length === 2 && Boolean(domain?.includes('.')) && value.trim().length <= 320;
}

function readPending(): PendingOrder | null {
  try {
    const raw = window.localStorage.getItem(PENDING_KEY);
    return raw ? (JSON.parse(raw) as PendingOrder) : null;
  } catch {
    return null;
  }
}

function writePending(value: PendingOrder | null) {
  try {
    if (value) window.localStorage.setItem(PENDING_KEY, JSON.stringify(value));
    else window.localStorage.removeItem(PENDING_KEY);
  } catch {
    // Приватный режим — просто не сохраняем.
  }
}

function formatExpiry(value: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function CheckoutDialog({
  open,
  onOpenChange,
  target,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  target: CheckoutTarget;
}) {
  const t = useTranslations('checkout');
  const [email, setEmail] = useState('');
  const [phase, setPhase] = useState<Phase>('form');
  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const timerRef = useRef<number | null>(null);
  const attemptsRef = useRef(0);
  const mountedRef = useRef(true);

  const stopPolling = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopPolling();
    };
  }, [stopPolling]);

  const finishOrder = useCallback(
    (paid: OrderResponse) => {
      stopPolling();
      writePending(null);
      setOrder(paid);
      setPhase('paid');
    },
    [stopPolling],
  );

  const poll = useCallback(
    async (orderId: string, accessToken?: string) => {
      attemptsRef.current += 1;
      if (attemptsRef.current > 300) {
        stopPolling();
        if (mountedRef.current) {
          setPhase('failed');
          setError(t('timeout'));
        }
        return;
      }
      try {
        const current = await getOrder(orderId, accessToken);
        if (!mountedRef.current) return;
        if (current.status === 'paid') {
          finishOrder(current);
        } else if (current.status === 'canceled' || current.status === 'failed') {
          stopPolling();
          writePending(null);
          setOrder(current);
          setPhase(current.status === 'canceled' ? 'canceled' : 'failed');
        } else {
          setOrder(current);
        }
      } catch {
        // Сетевой сбой не фатален: заказ уже создан, продолжаем опрос.
      }
    },
    [finishOrder, stopPolling, t],
  );

  const startPolling = useCallback(
    (orderId: string, accessToken?: string) => {
      stopPolling();
      attemptsRef.current = 0;
      timerRef.current = window.setInterval(() => {
        void poll(orderId, accessToken);
      }, 2000);
      void poll(orderId, accessToken);
    },
    [poll, stopPolling],
  );

  const resumeOrder = useCallback(
    (orderId: string, accessToken?: string) => {
      setPhase('waiting');
      startPolling(orderId, accessToken);
    },
    [startPolling],
  );

  useEffect(() => {
    if (!open) return;
    try {
      setEmail(window.localStorage.getItem(EMAIL_KEY) ?? '');
    } catch {
      setEmail('');
    }
    if (!ordersAvailable) {
      setPhase('unavailable');
      return;
    }

    // Незавершённая оплата: продолжаем опрос, не создавая новый заказ.
    const pending = readPending();
    const sameTarget =
      pending &&
      pending.product === target.product &&
      pending.planId === target.planId &&
      pending.packId === target.packId;
    if (pending && sameTarget) {
      resumeOrder(pending.orderId, pending.accessToken);
    } else {
      setPhase('form');
    }
  }, [open, target.product, target.planId, target.packId, resumeOrder]);

  const handleClose = useCallback(
    (next: boolean) => {
      if (!next) {
        // Заказ не отменяем: пользователь мог уже оплатить. При повторном
        // открытии диалог сам продолжит проверку.
        stopPolling();
      }
      onOpenChange(next);
    },
    [onOpenChange, stopPolling],
  );

  const start = useCallback(async () => {
    if (!ordersAvailable) {
      setPhase('unavailable');
      return;
    }
    const normalized = email.trim().toLowerCase();
    if (!isValidEmail(normalized)) {
      setError(t('invalidEmail'));
      return;
    }
    try {
      window.localStorage.setItem(EMAIL_KEY, normalized);
    } catch {
      // Не критично.
    }

    setError(null);
    setOrder(null);
    setPhase('creating');

    // Окно открываем синхронно по клику, иначе браузер заблокирует popup
    // после await. Адрес подставим, когда сервер создаст заказ.
    const paymentWindow = window.open('', '_blank');
    if (paymentWindow) {
      paymentWindow.document.write(
        '<title>MacFlow</title><body style="font-family:system-ui;background:#111;color:#eee;display:flex;align-items:center;justify-content:center;height:100vh;margin:0">Открываем страницу оплаты…</body>',
      );
      paymentWindow.opener = null;
    }

    try {
      const created = await createOrder({
        product: target.product,
        plan: target.planId,
        packId: target.packId,
        email: normalized,
      });
      if (!mountedRef.current) return;

      if (created.status === 'paid') {
        paymentWindow?.close();
        finishOrder(created);
        return;
      }
      if (!created.paymentUrl) {
        paymentWindow?.close();
        setPhase('failed');
        setError(t('serverError'));
        return;
      }

      writePending({
        orderId: created.orderId,
        accessToken: created.accessToken ?? undefined,
        product: target.product,
        planId: target.planId,
        packId: target.packId,
      });
      setOrder(created);
      setPhase('waiting');
      if (paymentWindow) {
        paymentWindow.location.href = created.paymentUrl;
      }
      startPolling(created.orderId, created.accessToken ?? undefined);
    } catch (cause) {
      paymentWindow?.close();
      if (!mountedRef.current) return;
      setPhase('failed');
      setError(cause instanceof Error ? cause.message : t('serverError'));
    }
  }, [email, finishOrder, startPolling, t, target]);

  const checkNow = useCallback(async () => {
    const pending = readPending();
    const orderId = order?.orderId ?? pending?.orderId;
    if (!orderId) return;
    await poll(orderId, order?.accessToken ?? pending?.accessToken ?? undefined);
  }, [order?.accessToken, order?.orderId, poll]);

  const cancel = useCallback(async () => {
    stopPolling();
    const pending = readPending();
    const orderId = order?.orderId ?? pending?.orderId;
    const accessToken = order?.accessToken ?? pending?.accessToken ?? undefined;
    writePending(null);
    setPhase('canceled');
    if (orderId) {
      try {
        await cancelOrder(orderId, accessToken);
      } catch {
        // Заказ мог быть уже оплачен — не мешаем пользователю.
      }
    }
  }, [order?.accessToken, order?.orderId, stopPolling]);

  const copyKey = useCallback(async () => {
    const key = order?.licenseKey;
    if (!key) return;
    try {
      await navigator.clipboard.writeText(key);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }, [order?.licenseKey]);

  const openPaymentPage = useCallback(() => {
    if (order?.paymentUrl) window.open(order.paymentUrl, '_blank', 'noopener');
  }, [order?.paymentUrl]);

  const reset = useCallback(() => {
    stopPolling();
    writePending(null);
    setOrder(null);
    setError(null);
    setPhase('form');
  }, [stopPolling]);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{target.title}</DialogDescription>
        </DialogHeader>

        <div className="border-border/70 bg-secondary/40 mt-4 flex items-center justify-between rounded-xl border px-4 py-3">
          <span className="text-muted-foreground text-sm">{t('total')}</span>
          <span className="text-foreground text-xl font-semibold">
            {formatPrice(target.amount)}
          </span>
        </div>

        {phase === 'unavailable' && (
          <StatusCard
            icon={<AlertTriangle className="text-destructive size-5" aria-hidden="true" />}
            title={t('unavailableTitle')}
            body={t('unavailableBody')}
          />
        )}

        {phase === 'form' && (
          <div className="mt-4 space-y-3">
            <label className="text-foreground text-sm font-medium" htmlFor="checkout-email">
              {t('emailLabel')}
            </label>
            <Input
              id="checkout-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') void start();
              }}
              aria-invalid={Boolean(error) || undefined}
            />
            <p className="text-muted-foreground text-xs leading-relaxed">{t('emailHint')}</p>
            {error && <p className="text-destructive text-sm">{error}</p>}
            <Button
              variant="gradient"
              size="lg"
              className="w-full"
              disabled={!isValidEmail(email)}
              onClick={() => void start()}
            >
              <Lock className="size-4" aria-hidden="true" />
              {t('pay', { amount: formatPrice(target.amount) })}
            </Button>
            <p className="text-muted-foreground text-center text-xs leading-relaxed">
              {t('secureNote')}
            </p>
          </div>
        )}

        {phase === 'creating' && (
          <StatusCard
            icon={
              <Loader2 className="text-brand-foreground size-5 animate-spin" aria-hidden="true" />
            }
            title={t('creating')}
            body={t('creatingHint')}
          />
        )}

        {phase === 'waiting' && (
          <div className="mt-4 space-y-3">
            <StatusCard
              icon={
                <Loader2 className="text-brand-foreground size-5 animate-spin" aria-hidden="true" />
              }
              title={t('waiting')}
              body={t('waitingHint')}
            />
            {order?.paymentUrl && (
              <Button variant="outline" className="w-full" onClick={openPaymentPage}>
                <ExternalLink className="size-4" aria-hidden="true" />
                {t('openPayment')}
              </Button>
            )}
            <div className="flex gap-2">
              <Button variant="gradient" className="flex-1" onClick={() => void checkNow()}>
                <Check className="size-4" aria-hidden="true" />
                {t('checkNow')}
              </Button>
              <Button variant="ghost" onClick={() => void cancel()}>
                {t('cancel')}
              </Button>
            </div>
            <p className="text-muted-foreground text-center text-xs leading-relaxed">
              {t('resumeHint')}
            </p>
          </div>
        )}

        {phase === 'paid' && order && (
          <div className="mt-4 space-y-3">
            <StatusCard
              icon={<ShieldCheck className="text-brand-foreground size-5" aria-hidden="true" />}
              title={t('paidTitle')}
              body={order.productType === 'pack' ? t('paidPackBody') : t('paidPlanBody')}
            />

            {order.productType === 'plan' && order.licenseKey && (
              <div className="space-y-2">
                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                  {t('licenseKey')}
                </p>
                <div className="border-border/70 bg-secondary/40 flex items-center gap-2 rounded-xl border px-3 py-2">
                  <KeyRound className="text-brand-foreground size-4 shrink-0" aria-hidden="true" />
                  <code className="text-foreground flex-1 truncate font-mono text-sm">
                    {order.licenseKey}
                  </code>
                  <Button variant="ghost" size="icon-sm" onClick={() => void copyKey()}>
                    {copied ? (
                      <Check className="size-4" aria-hidden="true" />
                    ) : (
                      <Copy className="size-4" aria-hidden="true" />
                    )}
                    <span className="sr-only">{copied ? t('copied') : t('copy')}</span>
                  </Button>
                </div>
                {order.activateDeepLink && (
                  <Button variant="gradient" className="w-full" asChild>
                    <a href={order.activateDeepLink}>
                      <ExternalLink className="size-4" aria-hidden="true" />
                      {t('openApp')}
                    </a>
                  </Button>
                )}
                <p className="text-muted-foreground text-xs leading-relaxed">{t('planHint')}</p>
              </div>
            )}

            {order.productType === 'pack' && (
              <div className="space-y-2">
                {order.downloadArchiveUrl && (
                  <Button variant="gradient" className="w-full" asChild>
                    <a href={order.downloadArchiveUrl}>
                      <Download className="size-4" aria-hidden="true" />
                      {t('downloadPack')}
                    </a>
                  </Button>
                )}
                {order.downloadUrl && (
                  <Button variant="outline" className="w-full" asChild>
                    <a href={order.downloadUrl} target="_blank" rel="noreferrer">
                      <ExternalLink className="size-4" aria-hidden="true" />
                      {t('packFileList')}
                    </a>
                  </Button>
                )}
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {t('packHint', { date: formatExpiry(order.downloadExpiresAt) })}
                </p>
              </div>
            )}

            <Button variant="ghost" className="w-full" onClick={() => handleClose(false)}>
              {t('close')}
            </Button>
          </div>
        )}

        {(phase === 'canceled' || phase === 'failed') && (
          <div className="mt-4 space-y-3">
            <StatusCard
              icon={<AlertTriangle className="text-destructive size-5" aria-hidden="true" />}
              title={phase === 'canceled' ? t('canceledTitle') : t('failedTitle')}
              body={error ?? (phase === 'canceled' ? t('canceledBody') : t('failedBody'))}
            />
            <div className="flex gap-2">
              <Button variant="gradient" className="flex-1" onClick={reset}>
                {t('retry')}
              </Button>
              <Button variant="ghost" onClick={() => handleClose(false)}>
                {t('close')}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function StatusCard({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <div className="border-border/70 bg-secondary/40 mt-4 flex items-start gap-3 rounded-xl border px-4 py-3">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="text-foreground text-sm font-semibold">{title}</p>
        <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{body}</p>
      </div>
    </div>
  );
}
