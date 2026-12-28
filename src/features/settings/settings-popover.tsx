'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {MenuRow} from '@/components/ui/menu-row';
import {SelectionOption} from '@/components/ui/selection-option';
import {PopupHeader} from '@/components/ui/popup-header';
import {Popover} from '@/components/ui/popover';
import {palettes} from '../mandalart/model/palettes';
import type {Locale, PaletteId, StoredState, Theme} from '../mandalart/model/types';

export function PaletteDots({id}: {id: PaletteId}) {
  return <span className="palette-dots" aria-hidden="true">{Object.values(palettes[id]).map(color =>
    <i key={color} style={{background: color}}/>)}</span>;
}

interface Props {
  store: StoredState; palette: PaletteId; readOnly: boolean;
  onLocale: (locale: Locale) => void; onTheme: (theme: Theme) => void;
  onPalette: (palette: PaletteId) => void; onClose: () => void; onReset: () => void;
}

export function SettingsPopover({store, palette, readOnly, onLocale, onTheme, onPalette, onClose, onReset}: Props) {
  const t = useTranslations();
  const [view, setView] = useState<'home' | 'language' | 'display' | 'palette'>('home');
  const names = {ko: '한국어', en: 'English'};
  const title = view === 'home' ? t('settings') : t(view === 'display' ? 'display_mode' : view === 'palette' ? 'palette_title' : view);
  return <Popover className="settings-popover" label={title}>
    <PopupHeader title={title} closeLabel={t('close')} onClose={onClose}
      navigation={{backLabel: t('back'), onBack: view === 'home' ? undefined : () => setView('home')}}/>
    {view === 'home' ? <div className="settings-list">
      <MenuRow layout="settings" label={t('language')} trailing={names[store.locale]} chevron onClick={() => setView('language')}/>
      <MenuRow layout="settings" label={t('display_mode')} trailing={t(`mode_${store.theme}`)} chevron onClick={() => setView('display')}/>
      <MenuRow layout="settings" label={t('palette_title')} trailing={<PaletteDots id={palette}/>} chevron disabled={readOnly} onClick={() => setView('palette')}/>
      <MenuRow layout="settings" className="settings-reset" label={t('reset_selected_year')} disabled={readOnly} onClick={onReset}/>
    </div> : <div className={view === 'palette' ? 'palette-options' : 'settings-options'} role="radiogroup" aria-label={title}>
      {view === 'language' ? (['ko', 'en'] as const).map(locale => <SelectionOption key={locale} label={names[locale]} checked={store.locale === locale} lang={locale} onClick={() => onLocale(locale)}/>)
        : view === 'display' ? (['light', 'dark', 'system'] as const).map(theme => <SelectionOption key={theme} label={t(`mode_${theme}`)} checked={store.theme === theme} onClick={() => onTheme(theme)}/>)
          : (Object.keys(palettes) as PaletteId[]).map(id => <SelectionOption key={id} label={t(`palette_${id}`)} leading={<PaletteDots id={id}/>} checked={palette === id} onClick={() => onPalette(id)}/>)}
    </div>}
  </Popover>;
}
