'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { galleryVideos, heroItems, type MediaItem } from '@/lib/media/library';

type Mode = 'shared' | 'split' | 'panorama';
type Box = { x: number; y: number; w: number; h: number };
type Point = readonly [number, number];
type Quad = readonly [Point, Point, Point, Point];
/** a, b, c, d, e, f, g, h; матрица завершается единицей в [2][2]. */
type Homography = readonly [number, number, number, number, number, number, number, number];
type Stream = {
  current: string;
  next: string;
  index: number;
  nextIndex: number;
  changeAt: number;
  fadeStart: number | null;
  preparing: boolean;
};

/**
 * Замеры пользователя заданы относительно кадра 1482×938.
 * Фактический файл — 1264×800: это тот же кадр, равномерно уменьшенный
 * (~0,853), поэтому точки остаются в исходной системе координат и
 * переводятся в проценты без растягивания иллюстрации.
 *
 * В замерах нижние углы подписаны наоборот: у всех трёх экранов точка «BR»
 * стоит слева, а «BL» — справа. Сверка с пикселями изображения это
 * подтвердила. Точки расставлены по фактическим сторонам в порядке
 * TL → TR → BR → BL; исходные пары сохранены в комментариях.
 */
const DISPLAY_GEOMETRY = {
  sourceWidth: 1482,
  sourceHeight: 938,
  left: {
    points: [
      [58, 291], // TL
      [545, 309], // TR
      [545, 596], // BR (в замере: «BL» 545,596)
      [58, 605], // BL (в замере: «BR» 58,605)
    ],
  },
  center: {
    points: [
      [563, 341], // TL
      [912, 341], // TR
      [913, 603], // BR (в замере: «BL» 913,603)
      [562, 603], // BL (в замере: «BR» 562,603)
    ],
  },
  right: {
    points: [
      [932, 309], // TL
      [1431, 293], // TR
      [1431, 610], // BR (в замере: «BL» 1431,610)
      [931, 598], // BL (в замере: «BR» 931,598)
    ],
  },
} as const;

/** Система координат замеров; реальный файл масштабируется пропорционально. */
const FRAME_WIDTH = DISPLAY_GEOMETRY.sourceWidth;
const FRAME_HEIGHT = DISPLAY_GEOMETRY.sourceHeight;
const FRAME_SRC = '/multi-monitor-illustration-cropped.png';

function boxFromQuad(quad: Quad): Box {
  const xs = quad.map(([x]) => x);
  const ys = quad.map(([, y]) => y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

function rectQuad(box: Box): Quad {
  const { x, y, w, h } = box;
  return [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ];
}

function toQuad(points: readonly Point[]): Quad {
  return [points[0]!, points[1]!, points[2]!, points[3]!];
}

/**
 * Экраны в координатах иллюстрации. Порядок углов: TL → TR → BR → BL.
 * Bounding box каждого экрана выводится из четырёх измеренных точек.
 */
const SCREENS: { key: 'left' | 'center' | 'right'; color: string; quad: Quad; box: Box }[] = (
  [
    ['left', '#ff5c7a', DISPLAY_GEOMETRY.left.points],
    ['center', '#ffd166', DISPLAY_GEOMETRY.center.points],
    ['right', '#5ad1ff', DISPLAY_GEOMETRY.right.points],
  ] as const
).map(([key, color, points]) => {
  const quad = toQuad(points);
  return { key, color, quad, box: boxFromQuad(quad) };
});

/** Одна непрерывная поверхность для панорамного режима. */
const PANORAMA_QUAD: Quad = [
  SCREENS[0]!.quad[0],
  SCREENS[2]!.quad[1],
  SCREENS[2]!.quad[2],
  SCREENS[0]!.quad[3],
];
const PANORAMA_BOX: Box = boxFromQuad(PANORAMA_QUAD);

/** Переключатели — настоящие HTML-кнопки над иллюстрацией. */
const MODES: Mode[] = ['shared', 'split', 'panorama'];

function ModeIcon({ mode }: { mode: Mode }) {
  const props = {
    width: 14,
    height: 14,
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  if (mode === 'shared') {
    return (
      <svg {...props}>
        <rect x="2" y="3" width="12" height="10" rx="2" />
        <path d="M2 6.5h12" />
      </svg>
    );
  }

  if (mode === 'split') {
    return (
      <svg {...props}>
        <rect x="1.5" y="3" width="4" height="10" rx="1" />
        <rect x="6" y="3" width="4" height="10" rx="1" />
        <rect x="10.5" y="3" width="4" height="10" rx="1" />
      </svg>
    );
  }

  return (
    <svg {...props}>
      <rect x="1" y="4" width="14" height="8" rx="2" />
      <path d="M5 4v8M11 4v8" />
    </svg>
  );
}

const ROTATE_MS = 12_000;
const PRELOAD_MS = 3_200;
const FADE_MS = 700;

function percentX(value: number): string {
  return `${((value / FRAME_WIDTH) * 100).toFixed(3)}%`;
}

function percentY(value: number): string {
  return `${((value / FRAME_HEIGHT) * 100).toFixed(3)}%`;
}

function polygon(points: readonly Point[]): string {
  return `polygon(${points.map(([x, y]) => `${percentX(x)} ${percentY(y)}`).join(', ')})`;
}

/** Гомография «прямоугольник → четырёхугольник» с нормализацией H[2][2] = 1. */
function solveHomography(source: readonly Point[], target: readonly Point[]): Homography {
  const rows: number[][] = [];
  const values: number[] = [];

  for (let index = 0; index < 4; index += 1) {
    const [x, y] = source[index]!;
    const [u, v] = target[index]!;
    rows.push([x, y, 1, 0, 0, 0, -x * u, -y * u]);
    values.push(u);
    rows.push([0, 0, 0, x, y, 1, -x * v, -y * v]);
    values.push(v);
  }

  for (let column = 0; column < 8; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < 8; row += 1) {
      if (Math.abs(rows[row]![column]!) > Math.abs(rows[pivot]![column]!)) pivot = row;
    }
    if (pivot !== column) {
      const row = rows[column]!;
      rows[column] = rows[pivot]!;
      rows[pivot] = row;
      const value = values[column]!;
      values[column] = values[pivot]!;
      values[pivot] = value;
    }
    const divisor = rows[column]![column]!;
    if (Math.abs(divisor) < 1e-12) continue;
    for (let cell = column; cell < 8; cell += 1) rows[column]![cell]! /= divisor;
    values[column]! /= divisor;
    for (let row = 0; row < 8; row += 1) {
      if (row === column) continue;
      const factor = rows[row]![column]!;
      if (Math.abs(factor) < 1e-12) continue;
      for (let cell = column; cell < 8; cell += 1) {
        rows[row]![cell]! -= factor * rows[column]![cell]!;
      }
      values[row]! -= factor * values[column]!;
    }
  }

  return [
    values[0]!,
    values[1]!,
    values[2]!,
    values[3]!,
    values[4]!,
    values[5]!,
    values[6]!,
    values[7]!,
  ];
}

function applyHomography(matrix: Homography, [x, y]: Point): Point {
  const [a, b, c, d, e, f, g, h] = matrix;
  const divisor = g * x + h * y + 1;
  return [(a * x + b * y + c) / divisor, (d * x + e * y + f) / divisor];
}

/** Переводит гомографию из координат иллюстрации в CSS-пиксели холста. */
function cssMatrix(matrix: Homography, width: number, height: number): string {
  const sx = width / FRAME_WIDTH;
  const sy = height / FRAME_HEIGHT;
  const [a, b, c, d, e, f, g, h] = matrix;
  return `matrix3d(${a}, ${d}, 0, ${g / sx}, ${b}, ${e}, 0, ${h / sy}, 0, 0, 1, 0, ${c * sx}, ${f * sy}, 0, 1)`;
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  box: Box,
  width: number,
  height: number,
  alpha: number,
) {
  if (video.readyState < 2 || !video.videoWidth || !video.videoHeight || alpha <= 0) return;
  const sx = (box.x / FRAME_WIDTH) * width;
  const sy = (box.y / FRAME_HEIGHT) * height;
  const sw = (box.w / FRAME_WIDTH) * width;
  const sh = (box.h / FRAME_HEIGHT) * height;
  const scale = Math.max(sw / video.videoWidth, sh / video.videoHeight);
  const dw = video.videoWidth * scale;
  const dh = video.videoHeight * scale;
  ctx.globalAlpha = alpha;
  ctx.drawImage(video, sx + (sw - dw) / 2, sy + (sh - dh) / 2, dw, dh);
  ctx.globalAlpha = 1;
}

/**
 * Оживляет оригинальную иллюстрацию. Видеопотоки живут независимо от режима:
 * переключатель меняет только геометрию их отображения.
 */
export function MultiMonitorDemo() {
  const t = useTranslations('landing.demo');
  const [mode, setMode] = useState<Mode>('shared');
  const [blocked, setBlocked] = useState(false);
  const [debug, setDebug] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

  const videosRef = useRef<Record<string, HTMLVideoElement | null>>({});
  const canvasesRef = useRef<(HTMLCanvasElement | null)[]>([]);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const streamsRef = useRef<{ shared: Stream; split: Stream[] } | null>(null);
  const modeRef = useRef<Mode>('shared');
  const reduceRef = useRef(false);
  const dprRef = useRef(1);

  const videos = useMemo<MediaItem[]>(() => {
    const gallery = galleryVideos.filter((item) => item.kind === 'video');
    const fallback = heroItems.filter((item) => item.kind === 'video');
    const pool = gallery.length >= 3 ? gallery : [...gallery, ...fallback];
    const unique = pool.filter(
      (item, index) => pool.findIndex((other) => other.id === item.id) === index,
    );
    return unique.slice(0, 15);
  }, []);

  const activeIndex = Math.max(0, MODES.indexOf(mode));

  // Временный диагностический режим: ?demoDebug=1. В обычном режиме выключен.
  useEffect(() => {
    setDebug(new URLSearchParams(window.location.search).has('demoDebug'));
  }, []);

  const setSource = useCallback((slot: string, item: MediaItem | undefined, shouldPlay = false) => {
    const video = videosRef.current[slot];
    if (!video || !item) return;
    if (video.dataset.src === item.src) {
      if (shouldPlay) void video.play().catch(() => setBlocked(true));
      return;
    }
    video.dataset.src = item.src;
    video.src = item.src;
    video.load();
    if (shouldPlay) void video.play().catch(() => setBlocked(true));
  }, []);

  /** Играют только активные слои и слои, уже участвующие в переходе. */
  const activeSlots = useCallback((): string[] => {
    const streams = streamsRef.current;
    if (!streams) return [];
    return [streams.shared, ...streams.split].flatMap((stream) =>
      stream.fadeStart === null ? [stream.current] : [stream.current, stream.next],
    );
  }, []);

  const playAll = useCallback(() => {
    setBlocked(false);
    activeSlots().forEach((slot) => {
      const video = videosRef.current[slot];
      if (video?.dataset.src) void video.play().catch(() => setBlocked(true));
    });
  }, [activeSlots]);

  const changeMode = useCallback((next: Mode) => {
    modeRef.current = next;
    setMode(next);
  }, []);

  const handleVideoError = useCallback(
    (slot: string) => {
      const streams = streamsRef.current;
      if (!streams) return;
      const stream = [streams.shared, ...streams.split].find(
        (candidate) => candidate.current === slot || candidate.next === slot,
      );
      if (!stream) return;
      if (stream.current === slot) {
        stream.fadeStart = null;
        stream.changeAt = performance.now();
      } else {
        stream.preparing = false;
        stream.nextIndex = (stream.nextIndex + 1) % videos.length;
        setSource(slot, videos[stream.nextIndex]);
        if (stream.fadeStart !== null) {
          void videosRef.current[slot]?.play().catch(() => setBlocked(true));
        }
      }
    },
    [videos, setSource],
  );

  // Потоки создаются один раз и не пересоздаются при смене раскладки.
  useEffect(() => {
    if (videos.length < 3) return;
    const now = performance.now();
    const shared: Stream = {
      current: 'shared-a',
      next: 'shared-b',
      index: 0,
      nextIndex: 1 % videos.length,
      changeAt: now + ROTATE_MS,
      fadeStart: null,
      preparing: false,
    };
    const split = [0, 1, 2].map((screen) => ({
      current: `split-${screen}-a`,
      next: `split-${screen}-b`,
      index: screen % videos.length,
      nextIndex: (screen + 1) % videos.length,
      changeAt: now + ROTATE_MS + screen * 800,
      fadeStart: null,
      preparing: false,
    }));
    streamsRef.current = { shared, split };

    setSource(shared.current, videos[shared.index], true);
    setSource(shared.next, videos[shared.nextIndex]);
    split.forEach((stream) => {
      setSource(stream.current, videos[stream.index], true);
      setSource(stream.next, videos[stream.nextIndex]);
    });

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => {
      reduceRef.current = motion.matches;
    };
    syncMotion();
    motion.addEventListener('change', syncMotion);

    const onVisibility = () => {
      if (document.hidden) {
        Object.values(videosRef.current).forEach((video) => video?.pause());
      } else {
        playAll();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      motion.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [videos, setSource, playAll]);

  // Единый планировщик смены роликов — не зависит от выбранной раскладки.
  useEffect(() => {
    const timer = window.setInterval(() => {
      const streams = streamsRef.current;
      if (!streams || document.hidden) return;
      const now = performance.now();
      const rotate = reduceRef.current ? 30_000 : ROTATE_MS;
      const fade = reduceRef.current ? 0 : FADE_MS;

      const advance = (stream: Stream, count: number) => {
        if (stream.fadeStart !== null) {
          if (now - stream.fadeStart >= fade) {
            const previous = stream.current;
            stream.current = stream.next;
            stream.next = previous;
            stream.index = stream.nextIndex;
            stream.nextIndex = (stream.index + 1) % count;
            stream.changeAt = now + rotate;
            stream.fadeStart = null;
            stream.preparing = false;
            videosRef.current[stream.next]?.pause();
          }
          return;
        }
        if (now >= stream.changeAt - PRELOAD_MS && !stream.preparing) {
          stream.preparing = true;
          setSource(stream.next, videos[stream.nextIndex]);
        }
        if (now >= stream.changeAt) {
          const incoming = videosRef.current[stream.next];
          if (incoming && incoming.readyState >= 2) {
            void incoming.play().catch(() => setBlocked(true));
            stream.fadeStart = now;
          } else {
            // Текущий ролик остаётся видимым, пока следующий не готов.
            stream.changeAt = now + 400;
          }
        }
      };

      advance(streams.shared, videos.length);
      streams.split.forEach((stream) => advance(stream, videos.length));
    }, 120);
    return () => window.clearInterval(timer);
  }, [videos, setSource]);

  // Размер холстов и перспективных матриц привязан к размеру иллюстрации.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      dprRef.current = dpr;
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      setStageSize({ width, height });
      canvasesRef.current.forEach((canvas) => {
        if (!canvas) return;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);
      });
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Один цикл отрисовки для всех раскладок.
  useEffect(() => {
    let frame = 0;
    const render = () => {
      frame = window.requestAnimationFrame(render);
      const streams = streamsRef.current;
      if (!streams || document.hidden) return;
      const now = performance.now();
      const fade = reduceRef.current ? 0 : FADE_MS;
      const currentMode = modeRef.current;

      const paint = (
        ctx: CanvasRenderingContext2D,
        width: number,
        height: number,
        stream: Stream,
        box: Box,
      ) => {
        ctx.clearRect(0, 0, width, height);
        const outgoing = videosRef.current[stream.current];
        const incoming = videosRef.current[stream.next];
        const progress =
          stream.fadeStart === null ? 1 : Math.min(1, (now - stream.fadeStart) / fade);
        if (progress < 1 && outgoing) drawCover(ctx, outgoing, box, width, height, 1 - progress);
        const active = progress < 1 ? incoming : outgoing;
        if (active) drawCover(ctx, active, box, width, height, progress < 1 ? progress : 1);
      };

      canvasesRef.current.forEach((canvas, screen) => {
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const width = canvas.width / dprRef.current;
        const height = canvas.height / dprRef.current;
        const screenConfig = SCREENS[screen];
        if (!screenConfig) return;
        if (currentMode === 'split') {
          const stream = streams.split[screen];
          if (stream) paint(ctx, width, height, stream, screenConfig.box);
        } else if (currentMode === 'shared') {
          paint(ctx, width, height, streams.shared, screenConfig.box);
        } else {
          paint(ctx, width, height, streams.shared, PANORAMA_BOX);
        }
      });
    };
    frame = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  /**
   * Для каждого холста считаем гомографию из прямоугольника видеокадра в
   * четырёхугольник экрана. Clip-path задаём в прообразе этой гомографии —
   * после CSS-трансформации он совпадёт с физической границей дисплея.
   */
  const screenLayers = SCREENS.map((screen, index) => {
    const sourceQuad = mode === 'panorama' ? rectQuad(PANORAMA_BOX) : rectQuad(screen.box);
    const targetQuad = mode === 'panorama' ? PANORAMA_QUAD : screen.quad;
    const forward = solveHomography(sourceQuad, targetQuad);
    const inverse = mode === 'panorama' ? solveHomography(targetQuad, sourceQuad) : null;
    const clipPoints = inverse
      ? screen.quad.map((point) => applyHomography(inverse, point))
      : sourceQuad;
    const videoQuad = toQuad(sourceQuad.map((point) => applyHomography(forward, point)));
    const transform =
      stageSize.width > 0 && stageSize.height > 0
        ? cssMatrix(forward, stageSize.width, stageSize.height)
        : undefined;
    return { index, color: screen.color, clipPath: polygon(clipPoints), transform, videoQuad };
  });

  const videoSlots = [
    'shared-a',
    'shared-b',
    'split-0-a',
    'split-0-b',
    'split-1-a',
    'split-1-b',
    'split-2-a',
    'split-2-b',
  ];

  return (
    <div className="multi-demo">
      <div className="multi-demo-header">
        <h2 className="multi-demo-heading">
          {t('illustrationTitle')}
          <br />
          <span className="heading-gradient">{t('illustrationTitleAccent')}</span>
        </h2>
        <p className="multi-demo-subtitle">{t('illustrationSubtitle')}</p>
      </div>

      <div className="multi-demo-controls" role="group" aria-label={t('modeSwitcher')}>
        <span
          className="multi-demo-capsule"
          style={{ transform: `translateX(${activeIndex * 100}%)` }}
          aria-hidden="true"
        />
        {MODES.map((key) => (
          <button
            key={key}
            type="button"
            className={`multi-demo-mode mode-${key}${mode === key ? 'is-active' : ''}`}
            aria-pressed={mode === key}
            onClick={() => changeMode(key)}
          >
            <ModeIcon mode={key} />
            <span>{t(`modes.${key}`)}</span>
          </button>
        ))}
      </div>

      <div
        className={`multi-demo-stage mode-${mode}`}
        ref={stageRef}
        onClick={blocked ? playAll : undefined}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={FRAME_SRC} alt="" aria-hidden="true" className="multi-demo-frame" />

        <div className="multi-demo-screens" aria-hidden="true">
          {screenLayers.map((layer) => (
            <canvas
              key={layer.index}
              ref={(element) => {
                canvasesRef.current[layer.index] = element;
              }}
              className="multi-demo-screen"
              style={{ clipPath: layer.clipPath, transform: layer.transform }}
            />
          ))}
        </div>

        {debug ? (
          <svg
            className="multi-demo-debug"
            viewBox={`0 0 ${FRAME_WIDTH} ${FRAME_HEIGHT}`}
            aria-hidden="true"
          >
            {screenLayers.map((layer) => {
              const screen = SCREENS[layer.index]!;
              return (
                <g key={layer.index}>
                  {/* Контур физического экрана — уникальный цвет дисплея. */}
                  <polygon
                    className="multi-demo-debug-screen"
                    style={{ stroke: layer.color }}
                    points={screen.quad.map(([x, y]) => `${x},${y}`).join(' ')}
                  />
                  {/* Фактическая граница видеослоя после гомографии. */}
                  <polygon
                    className="multi-demo-debug-video"
                    points={layer.videoQuad.map(([x, y]) => `${x},${y}`).join(' ')}
                  />
                  {screen.quad.map(([x, y], corner) => (
                    <g key={corner}>
                      <circle
                        className="multi-demo-debug-point"
                        style={{ stroke: layer.color }}
                        cx={x}
                        cy={y}
                        r="7"
                      />
                      <text
                        className="multi-demo-debug-label"
                        style={{ fill: layer.color }}
                        x={x + 10}
                        y={y - 8}
                      >
                        {layer.index + 1}:{corner + 1}
                      </text>
                    </g>
                  ))}
                </g>
              );
            })}
          </svg>
        ) : null}

        <div className="multi-demo-video-pool" aria-hidden="true">
          {videoSlots.map((slot) => (
            <video
              key={slot}
              ref={(element) => {
                videosRef.current[slot] = element;
              }}
              muted
              playsInline
              preload="auto"
              tabIndex={-1}
              onError={() => handleVideoError(slot)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
