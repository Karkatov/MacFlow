import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

async function loadConfig() {
  vi.resetModules();
  return import('@/config/site');
}

async function loadOrders() {
  vi.resetModules();
  return import('@/lib/api/orders');
}

async function loadFetcher() {
  vi.resetModules();
  return import('@/lib/api/fetcher');
}

describe('конфигурация бэкенда', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', '');
    vi.stubEnv('NEXT_PUBLIC_USE_MOCK_DATA', 'true');
    vi.stubEnv('NEXT_PUBLIC_PAYMENT_PROVIDER', '');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('по умолчанию и при неизвестном значении использует sandbox', async () => {
    const config = await loadConfig();
    expect(config.siteConfig.PAYMENT_PROVIDER).toBe('sandbox');

    vi.stubEnv('NEXT_PUBLIC_PAYMENT_PROVIDER', 'local');
    expect((await loadConfig()).siteConfig.PAYMENT_PROVIDER).toBe('sandbox');
  });

  it('принимает robokassa как значения окружения', async () => {
    vi.stubEnv('NEXT_PUBLIC_PAYMENT_PROVIDER', 'robokassa');
    const config = await loadConfig();
    expect(config.siteConfig.PAYMENT_PROVIDER).toBe('robokassa');
  });

  it('считает бэкенд доступным только с API URL и без моков', async () => {
    expect((await loadConfig()).BACKEND_AVAILABLE).toBe(false);

    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'https://api.example.com');
    expect((await loadConfig()).BACKEND_AVAILABLE).toBe(false);

    vi.stubEnv('NEXT_PUBLIC_USE_MOCK_DATA', 'false');
    expect((await loadConfig()).BACKEND_AVAILABLE).toBe(true);
  });

  it('покупки включаются вместе с реальным бэкендом', async () => {
    expect((await loadConfig()).PURCHASES_AVAILABLE).toBe(false);
    expect((await loadOrders()).ordersAvailable).toBe(false);

    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'https://api.example.com');
    vi.stubEnv('NEXT_PUBLIC_USE_MOCK_DATA', 'false');
    expect((await loadConfig()).PURCHASES_AVAILABLE).toBe(true);
    expect((await loadOrders()).ordersAvailable).toBe(true);
  });

  it('apiFetch не делает запрос, когда бэкенд недоступен', async () => {
    const { ApiError, apiFetch, buildUrl } = await loadFetcher();
    const originalFetch = globalThis.fetch;
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    try {
      await expect(apiFetch('/health')).rejects.toBeInstanceOf(ApiError);
      expect(() => buildUrl('/health')).toThrow(ApiError);
      expect(fetchMock).not.toHaveBeenCalled();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('apiFetch работает при настроенном бэкенде', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'https://api.example.com');
    vi.stubEnv('NEXT_PUBLIC_USE_MOCK_DATA', 'false');

    const { apiFetch } = await loadFetcher();
    const originalFetch = globalThis.fetch;
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ status: 'ok' }),
    } as unknown as Response);
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    try {
      await expect(apiFetch('/health')).resolves.toEqual({ status: 'ok' });
      expect(fetchMock).toHaveBeenCalledOnce();
      expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.example.com/health');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
