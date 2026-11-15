'use client';

import { useEffect, useState } from 'react';
import {
  INACTIVE_TRIAL,
  TRIAL_CHANGE_EVENT,
  readLocalTrial,
  type LocalTrialState,
} from '@/lib/trial';

/**
 * Подписывается на локальный маркер Trial и обновляет остаток раз в минуту.
 * На сервере и при первом рендере возвращает неактивное состояние, чтобы
 * разметка совпадала при гидратации.
 */
export function useLocalTrial(): LocalTrialState {
  const [state, setState] = useState<LocalTrialState>(INACTIVE_TRIAL);

  useEffect(() => {
    const sync = () => setState(readLocalTrial());

    sync();
    window.addEventListener('storage', sync);
    window.addEventListener(TRIAL_CHANGE_EVENT, sync);
    const timer = window.setInterval(sync, 60_000);

    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(TRIAL_CHANGE_EVENT, sync);
      window.clearInterval(timer);
    };
  }, []);

  return state;
}
