'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Layers, Loader2, PackageOpen, RefreshCw } from 'lucide-react';
import type { Pack } from '@/types';
import { fetchPacks } from '@/lib/api/packs';
import { Link } from '@/i18n/navigation';
import { BuyButton } from '@/components/wallpaper/buy-button';
import { formatPrice } from '@/lib/utils/format';

/**
 * Каталог паков обоев. Загружается с API на клиенте, поэтому пак,
 * опубликованный в админке, появляется здесь сразу.
 */
export function PacksCatalog() {
  const t = useTranslations('packs');
  const [packs, setPacks] = useState<Pack[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    setPacks(null);
    try {
      const items = await fetchPacks();
      setPacks(items);
    } catch {
      setFailed(true);
      setPacks([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (packs === null) {
    return (
      <div className="text-muted-foreground mt-10 flex items-center justify-center gap-3 py-16 text-sm">
        <Loader2 className="text-brand-foreground size-5 animate-spin" aria-hidden="true" />
        {t('loading')}
      </div>
    );
  }

  if (packs.length === 0) {
    return (
      <div className="border-border/70 bg-card/40 mt-10 flex flex-col items-center gap-4 rounded-2xl border px-6 py-16 text-center">
        <span className="bg-brand/12 text-brand-foreground flex size-12 items-center justify-center rounded-2xl">
          <PackageOpen className="size-6" aria-hidden="true" />
        </span>
        <div>
          <p className="text-foreground text-base font-semibold">
            {failed ? t('errorTitle') : t('emptyTitle')}
          </p>
          <p className="text-muted-foreground mt-1 max-w-md text-sm leading-relaxed">
            {failed ? t('errorBody') : t('emptyBody')}
          </p>
        </div>
        {failed && (
          <button
            type="button"
            onClick={() => void load()}
            className="border-border hover:border-brand/50 text-foreground inline-flex items-center gap-2 rounded-full border px-5 py-2 text-sm transition-colors"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            {t('retry')}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {packs.map((pack) => (
        <PackCard key={pack.id} pack={pack} />
      ))}
    </div>
  );
}

function PackCard({ pack }: { pack: Pack }) {
  const t = useTranslations('packs');
  const preview =
    pack.coverUrl ||
    pack.wallpapers.find((item) => item.thumbnailUrl)?.thumbnailUrl ||
    pack.wallpapers.find((item) => item.fileUrl)?.fileUrl ||
    null;

  return (
    <article className="border-border/60 bg-card/50 hover:border-brand/35 group flex h-full flex-col overflow-hidden rounded-3xl border backdrop-blur-xl transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_26px_70px_-36px_var(--brand-glow)]">
      <Link
        href={`/packs/${pack.id}`}
        className="bg-secondary/40 relative block aspect-[16/10] overflow-hidden"
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt={pack.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="from-brand/25 to-brand/5 flex h-full w-full items-center justify-center bg-gradient-to-br">
            <Layers className="text-brand-foreground size-10" aria-hidden="true" />
          </div>
        )}
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
          <Layers className="size-3" aria-hidden="true" />
          {t('wallpapersCount', { count: pack.wallpapersCount })}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-foreground text-lg font-semibold tracking-tight">
            <Link href={`/packs/${pack.id}`} className="hover:text-brand-foreground">
              {pack.title}
            </Link>
          </h3>
          <span className="text-foreground shrink-0 text-lg font-bold">
            {formatPrice(pack.price)}
          </span>
        </div>

        {pack.description && (
          <p className="text-muted-foreground mt-2 line-clamp-3 flex-1 text-sm leading-relaxed">
            {pack.description}
          </p>
        )}

        <div className="mt-5 flex gap-2">
          <BuyButton
            product="pack"
            packId={pack.id}
            title={pack.title}
            amount={pack.price}
            size="sm"
            className="flex-1"
          />
          <Link
            href={`/packs/${pack.id}`}
            className="border-border text-foreground hover:border-brand/50 inline-flex h-9 items-center justify-center rounded-full border px-4 text-[13px] font-medium transition-colors"
          >
            {t('details')}
          </Link>
        </div>
      </div>
    </article>
  );
}
