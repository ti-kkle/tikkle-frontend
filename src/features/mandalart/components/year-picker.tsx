'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {Button} from '@/components/ui/button';
import {Popover} from '@/components/ui/popover';
import {ArrowButton} from '@/components/ui/arrow-button';
import type {YearData} from '../model/types';

export function YearPicker({year, years, onSelect}: {
  year: number; years: Record<string, YearData>; onSelect: (year: number) => void;
}) {
  const t = useTranslations();
  const [range, setRange] = useState(() => Math.min(9991, Math.max(1, Math.floor((year - 2020) / 9) * 9 + 2020)));
  return <Popover className="year-picker" label={t('choose_year')}>
    <div className="picker-head nav-control">
      <ArrowButton direction="previous" label={t('previous_years')} disabled={range === 1} onClick={() => setRange(Math.max(1, range - 9))}/>
      <span className="nav-value">{range} – {range + 8}</span>
      <ArrowButton direction="next" label={t('next_years')} disabled={range === 9991} onClick={() => setRange(Math.min(9991, range + 9))}/>
    </div>
    <div className="years">{Array.from({length: 9}, (_, index) => {
      const value = range + index, stored = years[value];
      const hasData = stored && (stored.title || Object.values(stored.sectors).some(sector => sector.title || sector.items.some(item => item.text)));
      return <Button key={value} className={`${value === year ? 'active ' : ''}${hasData ? 'has-data' : ''}`}
        aria-current={value === new Date().getFullYear() ? 'date' : undefined} onClick={() => onSelect(value)}>{value}</Button>;
    })}</div>
  </Popover>;
}
