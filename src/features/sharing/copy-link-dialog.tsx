'use client';

import {DialogActions} from '@/components/ui/dialog-actions';
import {useEffect, useRef} from 'react';
import {useTranslations} from 'next-intl';
import {Button} from '@/components/ui/button';
import {Modal} from '@/components/ui/modal';

export function CopyLinkDialog({url, onClose}: {url: string; onClose: () => void}) {
  const t = useTranslations();
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {field.current?.select();}, [url]);
  return <Modal label={t('copy_link')} initialFocus={field} onClose={onClose}>
    <h2>{t('copy_link')}</h2>
    <textarea className="my-[15px] min-h-[110px] w-full resize-y rounded-xl border border-menu-border bg-menu-hover p-3.5 text-[length:var(--font-size-18)] text-menu-text" ref={field} readOnly aria-label={t('snapshot_link')} value={url}/>
    <DialogActions><Button variant="primary" onClick={onClose}>{t('close')}</Button></DialogActions>
  </Modal>;
}
