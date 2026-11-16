import type { Pack } from '@/types';
import { siteConfig } from '@/config/site';

/**
 * Клиент паков обоев.
 *
 * Список и детали загружаются с API на клиенте: пак, опубликованный в
 * админке, появляется на сайте сразу, без пересборки статического экспорта.
 */

function baseUrl(): string {
  return siteConfig.API_BASE_URL.replace(/\/$/, '');
}

async function request<T>(path: string): Promise<T> {
  const base = baseUrl();
  if (!base) throw new Error('API base URL is not configured');

  const response = await fetch(`${base}${path}`, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as T;
}

/** Видимые паки. */
export async function fetchPacks(): Promise<Pack[]> {
  return request<Pack[]>('/api/packs');
}

/** Один пак по id. */
export async function fetchPack(id: string | number): Promise<Pack> {
  return request<Pack>(`/api/packs/${encodeURIComponent(String(id))}`);
}
