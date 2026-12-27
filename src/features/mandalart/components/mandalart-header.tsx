'use client';

import {useTranslations} from 'next-intl';
import {ArrowButton} from '@/components/ui/arrow-button';
import {Icon} from '@/components/ui/icon';
import type {EditorPopover} from '../hooks/use-editor-popover';
import type {YearData} from '../model/types';
import {YearPicker} from './year-picker';

interface Props {
  year: number; title: string; years: Record<string, YearData>; readOnly: boolean;
  popup: EditorPopover | null;
  onYear: (year: number) => void; onTitle: () => void; onToggle: (popup: EditorPopover) => void;
}

export function MandalartHeader({year, title, years, readOnly, popup, onYear, onTitle, onToggle}: Props) {
  const t = useTranslations();
  return <>
    <div className="yearrow"><div className="nav-control year-navigation">
      <ArrowButton direction="previous" label={t('previous_year')} disabled={readOnly || year === 1} onClick={() => onYear(year - 1)}/>
      <button className="plain year nav-value" data-popup="years" aria-expanded={popup === 'years'} disabled={readOnly} onClick={() => onToggle('years')}>{year}</button>
      <ArrowButton direction="next" label={t('next_year')} disabled={readOnly || year === 9999} onClick={() => onYear(year + 1)}/>
    </div><div className="header-tools">
      <button className="download" data-popup="share" aria-label={t('save_and_share')} aria-expanded={popup === 'share'} onClick={() => onToggle('share')}><Icon name="share"/></button>
      <button className="settings-button" data-popup="settings" aria-label={t('settings')} aria-expanded={popup === 'settings'} onClick={() => onToggle('settings')}><Icon name="settings"/></button>
    </div></div>
    <button className={`subtitle${title.trim() ? ' has-title' : ''}`} onClick={onTitle}>
      {!title.trim() && <span className="title-pencil" aria-hidden="true"><Icon name="pen"/></span>}
      <span>{title || t('goals_for_the_year')}</span>
    </button>
    {popup === 'years' && <YearPicker year={year} years={years} onSelect={onYear}/>}
  </>;
}
