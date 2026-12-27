'use client';

import {useTranslations} from 'next-intl';
import {Icon} from '@/components/ui/icon';
import type {Visibility} from '../mandalart/model/types';

interface Props {
  visibility: Visibility; readOnly: boolean;
  onVisibility: (visibility: Visibility) => void;
  onPNG: () => void; onShare: () => void; onBackup: () => void; onImport: () => void;
}

export function SharePopover({visibility, readOnly, onVisibility, onPNG, onShare, onBackup, onImport}: Props) {
  const t = useTranslations();
  return <div className="popover export-menu" role="dialog" aria-label={t('save_and_share')}>
    <button className="export-row" aria-describedby="image-export-note" onClick={onPNG}><Icon name="download"/><span className="export-label"><span>{t('save_image')}</span><small id="image-export-note" className="export-note">{t('save_image_full_description')}</small></span><span className="file-type">PNG</span></button>
    {!readOnly && <><button className="export-row" onClick={onBackup}><Icon name="download"/><span>{t('backup_data')}</span><span className="file-type">JSON</span></button>
      <button className="export-row" onClick={onImport}><Icon name="upload"/><span>{t('import_data')}</span><span className="file-type">JSON</span></button></>}
    <div className="share-section"><div className="share-heading">{t('visibility')}</div>
      <div className="visibility-options" role="radiogroup" aria-label={t('visibility_for_this_year')}>
        {(['private', 'unlisted', 'public'] as const).map(value => <button key={value} className="visibility-option" role="radio" aria-checked={visibility === value}
          disabled={readOnly || value === 'public'} onClick={() => onVisibility(value)}>
          <span className="radio-dot"/><span><strong>{t(value === 'private' ? 'only_me' : value === 'unlisted' ? 'anyone_with_the_link' : 'everyone')}{value === 'public' && <em>{t('coming_soon')}</em>}</strong>
            <small>{t(value === 'private' ? 'keep_goals_on_this_browser' : value === 'unlisted' ? 'anyone_with_the_snapshot_link_can_view' : 'visible_to_everyone_in_explore')}</small></span>
        </button>)}
      </div><p className="share-note">{t('snapshot_links_cannot_be_revoked_after_sharing')}</p>
      <button className="export-row share-link" disabled={visibility === 'private' && !readOnly} onClick={onShare}><Icon name="share"/><span>{t('copy_link')}</span></button>
    </div>
  </div>;
}
