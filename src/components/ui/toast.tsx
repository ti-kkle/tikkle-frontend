'use client';

import {useCallback, useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';

export interface Notice {key: string; serial: number}

export function useToast() {
  const [notice, setNotice] = useState<Notice | null>(null);
  const notify = useCallback((key: string) => setNotice(current => ({key, serial: (current?.serial || 0) + 1})), []);
  const dismiss = useCallback(() => setNotice(null), []);
  return {notice, notify, dismiss};
}

export function Toast({notice, onDismiss}: {notice: Notice; onDismiss: () => void}) {
  const t = useTranslations();
  useEffect(() => {
    const timer = setTimeout(onDismiss, 4200);
    return () => clearTimeout(timer);
  }, [notice.serial, onDismiss]);
  return <div id="toast" className={`pointer-events-none transition-opacity duration-200 fixed bottom-[90px] left-1/2 z-30 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-[30px] bg-toast-surface px-5 py-3 text-center text-[length:var(--font-size-14)] text-toast-text [overflow-wrap:anywhere] dark:shadow-(--shadow-toast) ${notice.key === 'snapshot_link_copied' ? 'whitespace-nowrap' : ''}`} role="status" aria-live="polite">{t(notice.key)}</div>;
}
