'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {Button} from '@/components/ui/button';
import {ConfirmDialog} from '@/components/ui/confirm-dialog';
import {CustomPaletteActions} from './custom-palette-actions';
import {CustomPaletteEditor} from './custom-palette-editor';
import {MAX_CUSTOM_PALETTES} from '../mandalart/model/custom-palettes';
import {MenuRow} from '@/components/ui/menu-row';
import {SelectionOption} from '@/components/ui/selection-option';
import {PopupHeader} from '@/components/ui/popup-header';
import {Popover} from '@/components/ui/popover';
import {palettes} from '../mandalart/model/palettes';
import type {CustomPalette, PaletteColors, Locale, PaletteId, StoredState, Theme} from '../mandalart/model/types';

export function PaletteDots({id = 'mono', colors}: {id?: PaletteId; colors?: PaletteColors}) {
  const palette = colors || palettes[id];
  return <span className="flex items-center gap-[3px] in-[.palette-options]:gap-[5px] in-[.custom-palette-row]:gap-[5px]" aria-hidden="true">{[palette.core, palette.title, palette.completed].map((color, index) =>
    <i className="block size-3.5 rounded-full shadow-(--shadow-color-swatch) in-[.custom-palette-row]:shadow-none" key={index} style={{background: color}}/>)}</span>;
}

interface Props {
  store: StoredState; palette: PaletteId; readOnly: boolean;
  customPalette?: CustomPalette;
  onCustomSelect: (palette: CustomPalette) => void;
  onCustomSave: (palette: CustomPalette) => void;
  onCustomDelete: (id: string) => void;
  onLocale: (locale: Locale) => void; onTheme: (theme: Theme) => void;
  onPalette: (palette: PaletteId) => void; onClose: () => void; onReset: () => void;
}

export function SettingsPopover({store, palette, readOnly, onLocale, onTheme, onPalette, onClose, onReset, customPalette, onCustomSelect, onCustomSave, onCustomDelete}: Props) {
  const t = useTranslations();
  const [view, setView] = useState<'home' | 'language' | 'display' | 'palette'>('home');
  const [editing, setEditing] = useState<CustomPalette | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<CustomPalette | null>(null);
  const names = {ko: '한국어', en: 'English'};
  const title = view === 'palette' && editing !== undefined ? t(editing ? 'custom_palette_edit' : 'custom_palette_create') : view === 'home' ? t('settings') : t(view === 'display' ? 'display_mode' : view === 'palette' ? 'palette_title' : view);
  return <><Popover className="settings-popover px-2 pt-3 pb-2" label={title}>
    <PopupHeader title={title} closeLabel={t('close')} onClose={onClose}
      navigation={{backLabel: t('back'), onBack: view === 'home' ? undefined : () => {if (view === 'palette' && editing !== undefined) setEditing(undefined); else setView('home');}}}/>
    {view === 'home' ? <div className="my-1">
      <MenuRow layout="settings" label={t('language')} trailing={names[store.locale]} chevron onClick={() => setView('language')}/>
      <MenuRow layout="settings" label={t('display_mode')} trailing={t(`mode_${store.theme}`)} chevron onClick={() => setView('display')}/>
      <MenuRow layout="settings" label={t('palette_title')} trailing={<PaletteDots id={palette} colors={customPalette}/>} chevron disabled={readOnly} onClick={() => setView('palette')}/>
      <MenuRow layout="settings" className="text-danger-text" label={t('reset_selected_year')} disabled={readOnly} onClick={onReset}/>
    </div> : view === 'palette' && editing !== undefined ? <CustomPaletteEditor key={editing?.id || 'new'} initial={editing} onCancel={() => setEditing(undefined)} onSave={value => {onCustomSave(value); setEditing(undefined);}}/> : <div className={view === 'palette' ? 'palette-options my-1 grid gap-1' : 'my-1'} role="radiogroup" aria-label={title}>
      {view === 'language' ? (['ko', 'en'] as const).map(locale => <SelectionOption key={locale} label={names[locale]} checked={store.locale === locale} lang={locale} onClick={() => onLocale(locale)}/>)
        : view === 'display' ? (['light', 'dark', 'system'] as const).map(theme => <SelectionOption key={theme} label={t(`mode_${theme}`)} checked={store.theme === theme} onClick={() => onTheme(theme)}/>)
          : (Object.keys(palettes) as PaletteId[]).map(id => <SelectionOption key={id} label={t(`palette_${id}`)} leading={<PaletteDots id={id}/>} checked={!customPalette && palette === id} onClick={() => onPalette(id)}/>)}
    </div>}
    {view === 'palette' && editing === undefined && !readOnly && <section className="mt-3 border-t border-menu-border pt-4" aria-label={t('custom_palette_library')}>
      <h3 className="m-0 px-3 pb-2 text-[length:var(--font-size-12)] font-normal text-menu-muted">{t('custom_palette_library')}</h3>
      <div role="radiogroup" aria-label={t('custom_palette_library')}>{(store.customPalettes || []).map(item => <div className="custom-palette-row flex items-center gap-0 [&>[role=radio]]:min-w-0 [&>[role=radio]]:flex-1" key={item.id}>
        <SelectionOption label={item.name} leading={<PaletteDots colors={item}/>} checked={customPalette?.id === item.id} onClick={() => onCustomSelect(item)}/>
        <CustomPaletteActions name={item.name} onEdit={() => setEditing(item)} onDelete={() => setDeleting(item)}/>
      </div>)}</div>
      <Button className="min-h-(--control-size) w-full rounded-[10px] border-0 bg-transparent px-3 py-2 text-left text-[length:var(--menu-font-size)] text-control enabled:hover:bg-menu-hover enabled:active:bg-menu-hover disabled:cursor-default disabled:opacity-45" disabled={(store.customPalettes?.length || 0) >= MAX_CUSTOM_PALETTES} onClick={() => setEditing(null)}>＋ {t('custom_palette_create')}</Button>
    </section>}
  </Popover>
    {deleting && <ConfirmDialog title={t('custom_palette_delete_title', {name: deleting.name})}
      cancelLabel={t('cancel')} confirmLabel={t('custom_palette_delete_action')} dangerous disabled={readOnly}
      onClose={() => setDeleting(null)} onConfirm={() => {if (!readOnly) onCustomDelete(deleting.id); setDeleting(null);}}>
      <p>{t('custom_palette_delete_description')}</p>
    </ConfirmDialog>}
  </>;
}
