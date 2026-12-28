'use client';

import {useState, type RefObject} from 'react';
import {useTranslations} from 'next-intl';
import {Modal} from '@/components/ui/modal';
import {downloadBackup, parseBackup} from './backup';
import type {StoredState} from '../mandalart/model/types';

export function BackupInput({inputRef, onImport, notify, disabled, current}: {
  inputRef: RefObject<HTMLInputElement | null>; onImport: (store: StoredState) => boolean;
  notify: (key: string) => void; disabled: boolean;
  current: StoredState;
}) {
  const t = useTranslations();
  const [pending, setPending] = useState<StoredState | null>(null);
  const years = Object.keys(pending?.years || {}).sort((a, b) => Number(a) - Number(b));
  const overlapping = years.filter(year => Object.hasOwn(current.years, year));
  return <><input ref={inputRef} type="file" accept="application/json,.json" className="hidden" aria-label={t('import_data')}
    disabled={disabled} onChange={async event => {
      const file = event.target.files?.[0]; event.target.value = '';
      if (!file) return;
      try {
        if (file.size > 5_000_000) throw new Error('Too large');
        const incoming = parseBackup(await file.text());
        if (!Object.keys(incoming.years).length) {notify('empty_backup'); return;}
        setPending(incoming);
      } catch {notify('invalid_backup');}
    }}/>
    {pending && <Modal label={t('restore_backup')} onClose={() => setPending(null)}>
      <h2>{t('restore_backup')}</h2>
      <p>{t('restore_years', {years: years.join(', ')})}</p>
      {overlapping.length > 0 && <p>{t('restore_overwrite', {years: overlapping.join(', ')})}</p>}
      <p>{t('restore_preserve_settings')}</p>
      <button type="button" className="restore-download" onClick={() => downloadBackup(current)}>{t('backup_current_data')}</button>
      <div className="dialog-actions">
        <button className="pill" onClick={() => setPending(null)}>{t('cancel')}</button>
        <button className="pill primary" disabled={disabled} onClick={() => {
          if (onImport(pending)) {setPending(null); notify('import_complete');}
          else notify('restore_failed');
        }}>{t('restore_backup')}</button>
      </div>
    </Modal>}
  </>;
}
