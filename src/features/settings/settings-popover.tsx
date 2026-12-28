'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {ArrowButton} from '@/components/ui/arrow-button';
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
  return <div className="popover settings-popover" role="dialog" aria-label={title}>
    <header className="sheet-header"><div className="settings-heading">
      {view !== 'home' && <ArrowButton direction="previous" label={t('back')} onClick={() => setView('home')}/>}
      <h2>{title}</h2></div><button className="sheet-close" aria-label={t('close')} onClick={onClose}>×</button></header>
    {view === 'home' ? <div className="settings-list">
      <button className="settings-row" onClick={() => setView('language')}><span>{t('language')}</span><span className="settings-value">{names[store.locale]}</span><span className="settings-chevron">›</span></button>
      <button className="settings-row" onClick={() => setView('display')}><span>{t('display_mode')}</span><span className="settings-value">{t(`mode_${store.theme}`)}</span><span className="settings-chevron">›</span></button>
      <button className="settings-row" disabled={readOnly} onClick={() => setView('palette')}><span>{t('palette_title')}</span><span className="settings-value"><PaletteDots id={palette}/></span><span className="settings-chevron">›</span></button>
      <button className="settings-row settings-reset" disabled={readOnly} onClick={onReset}><span>{t('reset_selected_year')}</span></button>
    </div> : <div className={view === 'palette' ? 'palette-options' : 'settings-options'} role="radiogroup" aria-label={title}>
      {view === 'language' ? (['ko', 'en'] as const).map(locale => <button key={locale} className="settings-choice" role="radio" aria-checked={store.locale === locale} lang={locale} onClick={() => onLocale(locale)}><span>{names[locale]}</span><span className="palette-selected" aria-hidden="true">✓</span></button>)
        : view === 'display' ? (['light', 'dark', 'system'] as const).map(theme => <button key={theme} className="settings-choice" role="radio" aria-checked={store.theme === theme} onClick={() => onTheme(theme)}><span>{t(`mode_${theme}`)}</span><span className="palette-selected" aria-hidden="true">✓</span></button>)
          : (Object.keys(palettes) as PaletteId[]).map(id => <button key={id} className="palette-option" role="radio" aria-checked={palette === id} onClick={() => onPalette(id)}><PaletteDots id={id}/><span>{t(`palette_${id}`)}</span><span className="palette-selected" aria-hidden="true">✓</span></button>)}
    </div>}
  </div>;
}
