'use client';

import {useTranslations} from 'next-intl';
import {MenuRow} from '@/components/ui/menu-row';
import {SelectionOption} from '@/components/ui/selection-option';
import {Popover} from '@/components/ui/popover';
import {Icon} from '@/components/ui/icon';
import type {Visibility} from '../mandalart/model/types';

interface Props {
  visibility: Visibility; readOnly: boolean;
  onVisibility: (visibility: Visibility) => void;
  onPNG: () => void; onShare: () => void; onBackup: () => void; onImport: () => void;
}

export function SharePopover({visibility, readOnly, onVisibility, onPNG, onShare, onBackup, onImport}: Props) {
  const t = useTranslations();
  return <Popover className="export-menu gap-2.5 p-2" label={t('save_and_share')}>
    <MenuRow label={t('save_image')} leading={<Icon name="download"/>} trailing="PNG"
      description={t('save_image_full_description')} descriptionId="image-export-note" aria-describedby="image-export-note" onClick={onPNG}/>
    {!readOnly && <><MenuRow label={t('backup_data')} leading={<Icon name="download"/>} trailing="JSON" onClick={onBackup}/>
      <MenuRow label={t('import_data')} leading={<Icon name="upload"/>} trailing="JSON" onClick={onImport}/></>}
    <div className="mt-1 border-t border-menu-border pt-4 pb-1"><div className="mx-3 mb-3 text-[length:var(--menu-font-size)] text-menu-muted">{t('visibility')}</div>
      <div className="grid gap-0" role="radiogroup" aria-label={t('visibility_for_this_year')}>
        {(['private', 'unlisted', 'public'] as const).map(value => <SelectionOption key={value} indicator="radio" checked={visibility === value}
          disabled={readOnly || value === 'public'} onClick={() => onVisibility(value)}
          label={t(value === 'private' ? 'only_me' : value === 'unlisted' ? 'anyone_with_the_link' : 'everyone')}
          badge={value === 'public' ? t('coming_soon') : undefined}
          description={t(value === 'private' ? 'keep_goals_on_this_browser' : value === 'unlisted' ? 'anyone_with_the_snapshot_link_can_view' : 'visible_to_everyone_in_explore')}/>)}
      </div><p className="mx-3 mt-3 mb-2 text-[length:var(--font-size-12)] leading-[1.5] text-menu-muted">{t('snapshot_links_cannot_be_revoked_after_sharing')}</p>
      <MenuRow className="mt-4 transition-[background-color] duration-150 before:absolute before:inset-x-3 before:-top-2 before:h-px before:bg-menu-border before:content-[''] disabled:bg-transparent disabled:text-(--color-gray-400) disabled:opacity-100" label={t('copy_link')} leading={<Icon name="share"/>} disabled={visibility === 'private' && !readOnly} onClick={onShare}/>
    </div>
  </Popover>;
}
