import { siteConfig } from '@/config/site';

/**
 * Клиент заказов MacFlow.
 *
 * Сайт и приложение работают с одним контрактом `/api/orders`. Локальный
 * эмулятор и Robokassa отличаются только ссылкой `paymentUrl`, которую
 * возвращает сервер, поэтому этот модуль не знает о провайдере.
 *
 * Запросы идут напрямую с клиента на публичный API (CORS разрешён на
 * сервере). Так статический экспорт сайта продолжает работать без
 * собственного бэкенда.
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

/** Настроен ли адрес API. Без него покупка честно недоступна. */
export const ordersAvailable = Boolean(siteConfig.API_BASE_URL);

export class OrdersUnavailableError extends Error {
  constructor() {
    super('API base URL is not configured');
    this.name = 'OrdersUnavailableError';
  }
}

function baseUrl(): string {
  if (!siteConfig.API_BASE_URL) throw new OrdersUnavailableError();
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
