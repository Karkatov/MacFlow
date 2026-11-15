/**
 * Локальное состояние Trial на сайте.
 *
 * Сайт не имеет доступа к Keychain приложения, поэтому использует отдельный
 * локальный маркер: он показывает, что пользователь уже запустил 24-часовой
 * Trial на Mac. Пока маркер активен, на странице цен доступно специальное
 * предложение 690 ₽. Через 24 часа карточка полностью скрывается.
 *
 * Маркер не выдаёт Premium и не влияет на оплату — только на отображение
 * тарифов, как и требует правило «690 ₽ только при активном Trial».
 */
export const TRIAL_STORAGE_KEY = 'macflow-site-trial-start';
export const TRIAL_DURATION_MS = 24 * 60 * 60 * 1000;
export const TRIAL_CHANGE_EVENT = 'macflow-trial-change';

export type LocalTrialState = {
  active: boolean;
  startedAt: number | null;
  expiresAt: number | null;
  remainingMs: number;
};

export const INACTIVE_TRIAL: LocalTrialState = {
  active: false,
  startedAt: null,
  expiresAt: null,
  remainingMs: 0,
};

/** Читает маркер Trial из localStorage. Безопасно на сервере. */
export function readLocalTrial(now: number = Date.now()): LocalTrialState {
  if (typeof window === 'undefined') return INACTIVE_TRIAL;

  let startedAt: number | null = null;
  try {
    const raw = window.localStorage.getItem(TRIAL_STORAGE_KEY);
    const parsed = raw ? Number(raw) : NaN;
    if (Number.isFinite(parsed) && parsed > 0) startedAt = parsed;
  } catch {
    return INACTIVE_TRIAL;
  }

  if (startedAt === null) return INACTIVE_TRIAL;

  const expiresAt = startedAt + TRIAL_DURATION_MS;
  const remainingMs = Math.max(0, expiresAt - now);
  return {
    active: remainingMs > 0,
    startedAt,
    expiresAt,
    remainingMs,
  };
}

/** Запускает локальный 24-часовой маркер (если он ещё не запущен). */
export function startLocalTrial(now: number = Date.now()): LocalTrialState {
  if (typeof window === 'undefined') return INACTIVE_TRIAL;

  try {
    window.localStorage.setItem(TRIAL_STORAGE_KEY, String(now));
  } catch {
    return INACTIVE_TRIAL;
  }
  window.dispatchEvent(new Event(TRIAL_CHANGE_EVENT));
  return readLocalTrial(now);
}

/** Сбрасывает маркер — например, для повторной проверки отображения. */
export function clearLocalTrial(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(TRIAL_STORAGE_KEY);
  } catch {
    /* localStorage недоступен — состояние просто не сохранится */
  }
  window.dispatchEvent(new Event(TRIAL_CHANGE_EVENT));
}

/** «23 ч 40 мин» — компактный остаток Trial. */
export function formatTrialRemaining(remainingMs: number): string {
  const totalMinutes = Math.max(0, Math.ceil(remainingMs / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours <= 0) return `${minutes} мин`;
  return `${hours} ч ${minutes} мин`;
}
