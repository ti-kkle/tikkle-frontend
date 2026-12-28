'use client';

import {useTranslations} from 'next-intl';
import {ConfirmDialog} from '@/components/ui/confirm-dialog';

export function ResetYearDialog({year, disabled, onClose, onBackup, onReset}: {
  year: number; disabled: boolean; onClose: () => void; onBackup: () => void; onReset: () => void;
}) {
  const t = useTranslations();
  return <ConfirmDialog title={t('reset_year_title', {year})} dangerous disabled={disabled}
    cancelLabel={t('cancel')} confirmLabel={t('reset')} onClose={onClose} onConfirm={onReset}
    backup={{label: t('reset_year_backup_link'), onSave: onBackup}}>
    <p>{t('reset_year_description')}<br/>{t('reset_year_warning')}</p>
    <p>{t('reset_year_preserve')}</p>
  </ConfirmDialog>;
}
