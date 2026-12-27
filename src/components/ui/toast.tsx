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
  return <div id="toast" className={`show${notice.key === 'snapshot_link_copied' ? ' toast-compact' : ''}`} role="status" aria-live="polite">{t(notice.key)}</div>;
}
