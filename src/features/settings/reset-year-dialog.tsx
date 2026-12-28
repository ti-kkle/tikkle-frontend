'use client';

import {useRef} from 'react';
import {useTranslations} from 'next-intl';
import {Modal} from '@/components/ui/modal';

export function ResetYearDialog({year, disabled, onClose, onBackup, onReset}: {
  year: number; disabled: boolean; onClose: () => void; onBackup: () => void; onReset: () => void;
}) {
  const t = useTranslations();
  const cancel = useRef<HTMLButtonElement>(null);
  return <Modal labelledBy="reset-year-title" initialFocus={cancel} onClose={onClose}>
    <h2 id="reset-year-title">{t('reset_year_title', {year})}</h2>
    <p>{t('reset_year_description')}<br/>{t('reset_year_warning')}</p>
    <p>{t('reset_year_preserve')}</p>
    <button type="button" className="restore-download" onClick={onBackup}>{t('reset_year_backup_link')}</button>
    <div className="dialog-actions">
      <button ref={cancel} className="reset-cancel" onClick={onClose}>{t('cancel')}</button>
      <button className="reset-confirm" disabled={disabled} onClick={onReset}>{t('reset')}</button>
    </div>
  </Modal>;
}
