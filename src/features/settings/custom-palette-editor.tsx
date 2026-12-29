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
  return <form className="px-3 pt-3 pb-1 [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-offset-2 [&_input:focus-visible]:outline-control" onSubmit={event => {
    event.preventDefault();
    if (name.trim()) onSave({...colors, name: name.trim(), id: initial?.id || crypto.randomUUID()});
  }}>
    <label className="mb-0 block border-b border-menu-border pb-4 text-[length:var(--menu-font-size)] text-menu-muted">{t('custom_palette_name')}
      <input className="mt-2 block h-(--size-input-compact) min-h-(--size-input-compact) w-full min-w-0 rounded-[10px] border border-menu-border bg-menu-surface px-3 py-0 text-base text-menu-text" value={name} maxLength={30} required onChange={event => setName(event.target.value)} placeholder={t('custom_palette_name')}/>
    </label>
    {(['core', 'title', 'completed'] as const).map(key => <label className="flex min-h-(--menu-row-height) items-center gap-2.5 border-b border-menu-border text-[length:var(--menu-font-size)]" key={key}>
      <span>{t(`custom_color_${key}`)}</span><span className="ml-auto text-[length:var(--font-size-11)] text-menu-muted tabular-nums">{colors[key].toUpperCase()}</span>
      <input className="custom-color-input size-7 shrink-0 cursor-pointer appearance-none overflow-hidden rounded-full border-0 bg-transparent p-0" type="color" aria-label={t(`custom_color_${key}`)} value={colors[key]}
        onChange={event => setColors(current => ({...current, [key]: event.target.value}))}/>
    </label>)}
    <div className="my-4 rounded-[10px] bg-menu-hover p-3"><div className="mb-3 text-center text-[length:var(--font-size-11)] text-menu-muted">{t('custom_palette_preview')}</div>
      <div className="mx-auto grid aspect-square w-full max-w-[180px] grid-cols-3 grid-rows-3 gap-[3px] rounded-[10px] bg-menu-border p-[5px]" aria-label={t('custom_palette_preview_label')}>
        {Array.from({length: 9}, (_, index) => {
          const key = index === 4 ? 'core' : index === 1 ? 'title' : index === 6 ? 'completed' : null;
          const background = key ? colors[key] : 'var(--menu-surface)';
          return <div className="grid min-w-0 place-items-center rounded-md p-[3px] text-center text-[length:var(--font-size-10)] leading-[1.5] [overflow-wrap:anywhere]" key={index} style={{background, color: key ? textColor(background) : 'var(--menu-muted)'}}>
            {t(key === 'core' ? 'core_goal' : key === 'title' ? 'sector_title' : key === 'completed' ? 'custom_completed_goal' : 'action_item')}
          </div>;
        })}
      </div>
    </div>
    <DialogActions className="mt-5 items-center border-t border-menu-border pt-4"><Button variant="secondary" onClick={onCancel}>{t('cancel')}</Button>
      <Button variant="primary" type="submit" disabled={!name.trim()}>{t('save')}</Button></DialogActions>
  </form>;
}
