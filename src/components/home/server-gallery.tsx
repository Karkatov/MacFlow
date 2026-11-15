'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Heart, Sparkles } from 'lucide-react';
import { siteConfig } from '@/config/site';

type FeedWallpaper = {
  id: string;
  title: string;
  category: string;
  categoryName?: string;
  fileUrl: string;
  thumbnailUrl?: string | null;
  isVideo: boolean;
  likesCount?: number;
  author?: string | null;
};

type FeedSection = {
  id: number;
  slug: string;
  name: string;
  title?: string;
  count: number;
  items: FeedWallpaper[];
};

type Feed = {
  popular: FeedWallpaper[];
  categories: FeedSection[];
};

function apiBase(): string {
  return siteConfig.API_BASE_URL.replace(/\/$/, '');
}

/**
 * Лента каталога с сервера MacFlow.
 *
 * Пока сервер не настроен (пустой `NEXT_PUBLIC_API_BASE_URL`) или недоступен,
 * показывается статическая галерея из `wallpapers/` — сайт остаётся цельным
 * даже без API. Когда сервер отвечает, сверху идут популярные обои, ниже —
 * подборки по категориям.
 */
export function ServerGallery({ fallback }: { fallback: ReactNode }) {
  const t = useTranslations('landing.serverGallery');
  const [feed, setFeed] = useState<Feed | null>(null);

  useEffect(() => {
    const base = apiBase();
    if (!base) return;

    const controller = new AbortController();

    (async () => {
      try {
        const response = await fetch(`${base}/api/wallpapers/feed?limit=12&per_category=8`, {
          signal: controller.signal,
          cache: 'no-store',
        });
        if (!response.ok) return;
        const data = (await response.json()) as Feed;
        if (!data.popular?.length && !data.categories?.length) return;
        setFeed(data);
      } catch {
        // Сервер недоступен — остаётся статическая галерея.
      }
    })();

    return () => controller.abort();
  }, []);

  if (!feed) return <>{fallback}</>;

  return (
    <section className="wallpaper-scrolling-section" id="catalog">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="wallpaper-scrolling-header" data-animate>
          <span className="section-label">{t('label')}</span>
          <h2 className="wallpaper-scrolling-title">{t('title')}</h2>
          <p className="wallpaper-scrolling-subtitle">{t('subtitle')}</p>
        </div>

        {feed.popular.length > 0 && (
          <div className="mt-8">
            <h3 className="text-foreground mb-4 flex items-center gap-2 text-sm font-semibold tracking-[0.12em] uppercase">
              <Sparkles className="text-brand-foreground size-4" aria-hidden="true" />
              {t('popular')}
            </h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {feed.popular.map((item) => (
                <CatalogCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 space-y-8">
          {feed.categories.map((section) => (
            <div key={`${section.id}-${section.slug}`}>
              <div className="mb-3 flex items-baseline justify-between gap-4">
                <h3 className="text-foreground text-lg font-semibold tracking-tight">
                  {section.title ?? section.name}
                </h3>
                <span className="text-muted-foreground text-xs">
                  {section.count} {t('items')}
                </span>
              </div>
              <div className="flex snap-x gap-4 overflow-x-auto pb-3">
                {section.items.map((item) => (
                  <div key={item.id} className="w-[190px] shrink-0 snap-start sm:w-[220px]">
                    <CatalogCard item={item} compact />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CatalogCard({ item, compact = false }: { item: FeedWallpaper; compact?: boolean }) {
  const preview = item.thumbnailUrl || item.fileUrl;

  return (
    <article className="group border-border/60 bg-card/50 hover:border-brand/35 overflow-hidden rounded-2xl border backdrop-blur-xl transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_44px_-26px_var(--brand-glow)]">
      <div className="bg-secondary/40 relative aspect-[3/4] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={preview}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute top-2 left-2 rounded-full bg-black/45 px-2 py-1 text-[10px] font-semibold tracking-[0.1em] text-white uppercase backdrop-blur">
          {item.isVideo ? 'Live' : 'Image'}
        </span>
        {(item.likesCount ?? 0) > 0 && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur">
            <Heart className="size-3" aria-hidden="true" />
            {item.likesCount}
          </span>
        )}
        {compact && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pt-8 pb-2">
            <p className="truncate text-xs font-semibold text-white">{item.title}</p>
          </div>
        )}
      </div>
      {!compact && (
        <div className="px-3 py-3">
          <p className="text-foreground truncate text-sm font-semibold">{item.title}</p>
          <p className="text-muted-foreground truncate text-xs">
            {item.author || item.categoryName || item.category}
          </p>
        </div>
      )}
    </article>
  );
}
