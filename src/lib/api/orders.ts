import { BACKEND_AVAILABLE, siteConfig } from '@/config/site';

/**
 * Клиент заказов MacFlow.
 *
 * Сайт и приложение работают с одним контрактом `/api/orders`. Sandbox и
 * Robokassa отличаются только ссылкой `paymentUrl`, которую возвращает
 * сервер, поэтому этот модуль не знает о провайдере.
 *
 * Запросы идут напрямую с клиента на публичный API (CORS разрешён на
 * сервере). В режиме моков или без адреса API покупки отключаются: реальные
 * заказы не должны создаваться в демо-окружении.
 */

export type OrderStatus = 'pending' | 'paid' | 'canceled' | 'failed' | 'refunded';

export interface OrderPackInfo {
  id: number;
  title: string;
  price: number;
}

export interface OrderResponse {
  orderId: string;
  status: OrderStatus;
  productType: 'plan' | 'pack';
  plan: string | null;
  email: string;
  amount: number;
  currency: string;
  createdAt: string | null;
  paidAt: string | null;
  paymentUrl: string | null;
  licenseKey: string | null;
  activateDeepLink: string | null;
  downloadUrl: string | null;
  downloadArchiveUrl: string | null;
  downloadExpiresAt: string | null;
  pack: OrderPackInfo | null;
  token?: string | null;
  premium?: boolean;
  /** Секрет заказа. Приходит только в ответе на создание заказа. */
  accessToken?: string | null;
}

export interface CreateOrderInput {
  product: 'plan' | 'pack';
  /** id тарифа: yearly | special | lifetime. */
  plan?: string;
  /** id пака из админки. */
  packId?: number;
  email: string;
  /** Необязательно: приложение передаёт аппаратный UUID для привязки. */
  hardwareUuid?: string;
}

/** Доступны ли реальные заказы: нужен адрес API и выключенные моки. */
export const ordersAvailable = BACKEND_AVAILABLE;

export class OrdersUnavailableError extends Error {
  constructor() {
    super(
      'Backend API is not available (check NEXT_PUBLIC_API_BASE_URL and NEXT_PUBLIC_USE_MOCK_DATA)',
    );
    this.name = 'OrdersUnavailableError';
  }
}

function baseUrl(): string {
  if (!BACKEND_AVAILABLE || !siteConfig.API_BASE_URL) throw new OrdersUnavailableError();
  return siteConfig.API_BASE_URL.replace(/\/$/, '');
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  headers.set('Accept', 'application/json');
  const response = await fetch(`${baseUrl()}${path}`, {
    ...init,
    headers,
    cache: 'no-store',
  });

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body?.detail) message = body.detail;
    } catch {
      // Тело не JSON — оставляем код статуса.
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

/** Создаёт заказ на тариф или пак. */
export async function createOrder(input: CreateOrderInput): Promise<OrderResponse> {
  return request<OrderResponse>('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      product: input.product,
      plan: input.plan,
      pack_id: input.packId,
      email: input.email,
      hardware_uuid: input.hardwareUuid,
    }),
  });
}

/** Текущее состояние заказа — используется для опроса после оплаты. */
export async function getOrder(
  orderId: string,
  accessToken?: string | null,
): Promise<OrderResponse> {
  return request<OrderResponse>(`/api/orders/${encodeURIComponent(orderId)}`, {
    headers: accessToken ? { 'X-Order-Token': accessToken } : undefined,
  });
}

/** Отмена неоплаченного заказа. */
export async function cancelOrder(
  orderId: string,
  accessToken?: string | null,
): Promise<OrderResponse> {
  return request<OrderResponse>(`/api/orders/${encodeURIComponent(orderId)}/cancel`, {
    method: 'POST',
    headers: accessToken ? { 'X-Order-Token': accessToken } : undefined,
  });
}
