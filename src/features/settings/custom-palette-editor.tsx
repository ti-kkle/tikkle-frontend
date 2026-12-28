'use client';

import {DialogActions} from '@/components/ui/dialog-actions';
import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {Button} from '@/components/ui/button';
import {palettes} from '@/styles/tokens/palettes';
import {textColor} from '../mandalart/model/custom-palettes';
import type {CustomPalette} from '../mandalart/model/types';

export function CustomPaletteEditor({initial, onSave, onCancel}: {
  initial: CustomPalette | null; onSave: (palette: CustomPalette) => void; onCancel: () => void;
}) {
  const t = useTranslations();
  const [name, setName] = useState(initial?.name || t('custom_palette_default'));
  const [colors, setColors] = useState({core: initial?.core || palettes.mono.core,
    title: initial?.title || palettes.mono.title, completed: initial?.completed || palettes.mono.completed});
  return <form className="custom-palette-editor" onSubmit={event => {
    event.preventDefault();
    if (name.trim()) onSave({...colors, name: name.trim(), id: initial?.id || crypto.randomUUID()});
  }}>
    <label className="custom-name-label">{t('custom_palette_name')}
      <input value={name} maxLength={30} required onChange={event => setName(event.target.value)} placeholder={t('custom_palette_name')}/>
    </label>
    {(['core', 'title', 'completed'] as const).map(key => <label className="custom-color-row" key={key}>
      <span>{t(`custom_color_${key}`)}</span><span className="custom-color-value">{colors[key].toUpperCase()}</span>
      <input type="color" aria-label={t(`custom_color_${key}`)} value={colors[key]}
        onChange={event => setColors(current => ({...current, [key]: event.target.value}))}/>
    </label>)}
    <div className="custom-preview-section"><div className="custom-preview-label">{t('custom_palette_preview')}</div>
      <div className="custom-palette-preview" aria-label={t('custom_palette_preview_label')}>
        {Array.from({length: 9}, (_, index) => {
          const key = index === 4 ? 'core' : index === 1 ? 'title' : index === 6 ? 'completed' : null;
          const background = key ? colors[key] : 'var(--menu-surface)';
          return <div key={index} style={{background, color: key ? textColor(background) : 'var(--menu-muted)'}}>
            {t(key === 'core' ? 'core_goal' : key === 'title' ? 'sector_title' : key === 'completed' ? 'custom_completed_goal' : 'action_item')}
          </div>;
        })}
      </div>
    </div>
    <DialogActions className="custom-palette-buttons"><Button variant="secondary" onClick={onCancel}>{t('cancel')}</Button>
      <Button variant="primary" className="sheet-done" type="submit" disabled={!name.trim()}>{t('save')}</Button></DialogActions>
  </form>;
}
