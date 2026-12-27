'use client';

import {type RefObject} from 'react';
import {useTranslations} from 'next-intl';
import {parseBackup} from './backup';
import type {StoredState} from '../mandalart/model/types';

export function BackupInput({inputRef, onImport, notify, disabled}: {
  inputRef: RefObject<HTMLInputElement | null>; onImport: (store: StoredState) => void;
  notify: (key: string) => void; disabled: boolean;
}) {
  const t = useTranslations();
  return <input ref={inputRef} type="file" accept="application/json,.json" className="hidden" aria-label={t('import_data')}
    disabled={disabled} onChange={async event => {
      const file = event.target.files?.[0]; event.target.value = '';
      if (!file) return;
      try {
        if (file.size > 5_000_000) throw new Error('Too large');
        onImport(parseBackup(await file.text()));
        notify('import_complete');
      } catch {notify('invalid_backup');}
    }}/>
}
