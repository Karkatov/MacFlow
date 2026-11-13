/**
 * Хранение выбора по cookie.
 *
 * Модуль клиентский: использует localStorage. На сервере ничего не делает.
 * Технические cookie работают всегда, необязательные категории включаются
 * только после явного выбора пользователя.
 */

export const CONSENT_STORAGE_KEY = 'macflow-cookie-consent';
export const CONSENT_VERSION = 1;

export interface ConsentChoice {
  /** Технические cookie — всегда включены. */
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  version: number;
  updatedAt: string;
}

export const DEFAULT_CONSENT: ConsentChoice = {
  necessary: true,
  analytics: false,
  marketing: false,
  version: CONSENT_VERSION,
  updatedAt: '',
};

/** Событие, которым футер открывает настройки cookie. */
export const OPEN_COOKIE_SETTINGS_EVENT = 'macflow:open-cookie-settings';

/** Безопасное чтение сохранённого выбора. */
export function readConsent(): ConsentChoice | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentChoice>;
    if (parsed.version !== CONSENT_VERSION) return null;
    return {
      necessary: true,
      analytics: parsed.analytics === true,
      marketing: parsed.marketing === true,
      version: CONSENT_VERSION,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return null;
  }
}

/** Сохранение выбора. Возвращает сохранённое значение. */
export function writeConsent(choice: Omit<ConsentChoice, 'version' | 'updatedAt' | 'necessary'>) {
  const value: ConsentChoice = {
    necessary: true,
    analytics: choice.analytics,
    marketing: choice.marketing,
    version: CONSENT_VERSION,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(value));
    } catch {
      /* localStorage может быть недоступен — выбор не сохранится */
    }
  }
  return value;
}

/**
 * Точка подключения необязательных скриптов.
 *
 * Вызывается только после явного согласия. Сейчас аналитика не настроена,
 * поэтому функция намеренно ничего не запускает: здесь должен появиться
 * код инициализации конкретного провайдера после его выбора и проверки.
 */
export function applyOptionalTechnologies(choice: ConsentChoice) {
  // Здесь должен появиться код инициализации конкретного провайдера.
  // Пока аналитика не настроена, запускать нечего.
  void choice;
}
