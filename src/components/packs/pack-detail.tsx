'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowLeft, Layers, Loader2, PackageX } from 'lucide-react';
import type { Pack } from '@/types';
import { fetchPack } from '@/lib/api/packs';
import { Link } from '@/i18n/navigation';
import { BuyButton } from '@/components/wallpaper/buy-button';
import { formatPrice } from '@/lib/utils/format';

/** Страница одного пака: состав, обложка и покупка через общий checkout. */
export function PackDetail({ id }: { id: string }) {
  const t = useTranslations('packs');
  const [pack, setPack] = useState<Pack | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await fetchPack(id);
        if (alive) setPack(data);
      } catch {
        if (alive) setFailed(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  if (failed) {
    return (
      <div className="border-border/70 bg-card/40 mx-auto mt-10 flex max-w-xl flex-col items-center gap-4 rounded-2xl border px-6 py-16 text-center">
        <PackageX className="text-muted-foreground size-10" aria-hidden="true" />
        <div>
          <p className="text-foreground text-base font-semibold">{t('notFoundTitle')}</p>
          <p className="text-muted-foreground mt-1 text-sm">{t('notFoundBody')}</p>
        </div>
        <Link
          href="/packs"
          className="border-border hover:border-brand/50 text-foreground inline-flex items-center gap-2 rounded-full border px-5 py-2 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t('backToPacks')}
        </Link>
      </div>
    );
  }

  if (!pack) {
    return (
      <div className="text-muted-foreground mt-10 flex items-center justify-center gap-3 py-16 text-sm">
        <Loader2 className="text-brand-foreground size-5 animate-spin" aria-hidden="true" />
        {t('loading')}
      </div>
    );
  }

  return (
    <div>
      <Link
        href="/packs"
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm transition-colors"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t('backToPacks')}
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div className="border-border/60 bg-secondary/40 overflow-hidden rounded-3xl border">
          {pack.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={pack.coverUrl}
              alt={pack.title}
              className="aspect-[16/10] w-full object-cover"
            />
          ) : (
            <div className="from-brand/25 to-brand/5 flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br">
              <Layers className="text-brand-foreground size-14" aria-hidden="true" />
            </div>
          )}
        </div>

        <div>
          <span className="text-brand-foreground bg-brand/10 border-brand/30 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold">
            <Layers className="size-3.5" aria-hidden="true" />
            {t('wallpapersCount', { count: pack.wallpapersCount })}
          </span>
          <h1 className="text-foreground mt-4 text-3xl font-bold tracking-tight">{pack.title}</h1>
          {pack.description && (
            <p className="text-muted-foreground mt-3 text-sm leading-relaxed">{pack.description}</p>
          )}

          <div className="border-border/70 bg-card/50 mt-6 rounded-2xl border p-5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-muted-foreground text-sm">{t('priceLabel')}</span>
              <span className="text-foreground text-2xl font-bold">{formatPrice(pack.price)}</span>
            </div>
            <BuyButton
              product="pack"
              packId={pack.id}
              title={pack.title}
              amount={pack.price}
              size="lg"
              className="mt-4 w-full"
            />
            <p className="text-muted-foreground mt-3 text-xs leading-relaxed">
              {t('purchaseNote')}
            </p>
          </div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="text-foreground text-xl font-semibold tracking-tight">
          {t('contentsTitle')}
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {pack.wallpapers.map((item) => {
            const preview = item.thumbnailUrl || item.fileUrl;
            return (
              <article
                key={item.id}
                className="border-border/60 bg-card/50 group overflow-hidden rounded-2xl border"
              >
                <div className="bg-secondary/40 relative aspect-[3/4] overflow-hidden">
                  {preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={preview}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Layers className="text-muted-foreground size-6" aria-hidden="true" />
                    </div>
                  )}
                  <span className="absolute top-2 left-2 rounded-full bg-black/45 px-2 py-1 text-[10px] font-semibold tracking-[0.1em] text-white uppercase backdrop-blur">
                    {item.isVideo ? 'Live' : 'Image'}
                  </span>
                </div>
                <div className="px-3 py-3">
                  <p className="text-foreground truncate text-sm font-semibold">{item.title}</p>
                  <p className="text-muted-foreground truncate text-xs">{item.categoryName}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
