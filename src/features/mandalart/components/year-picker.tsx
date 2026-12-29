'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {NavigationGroup, NavigationValue} from '@/components/ui/navigation';
import {Button} from '@/components/ui/button';
import {Popover} from '@/components/ui/popover';
import {ArrowButton} from '@/components/ui/arrow-button';
import type {YearData} from '../model/types';

export function YearPicker({year, years, onSelect}: {
  year: number; years: Record<string, YearData>; onSelect: (year: number) => void;
}) {
  const t = useTranslations();
  const [range, setRange] = useState(() => Math.min(9991, Math.max(1, Math.floor((year - 2020) / 9) * 9 + 2020)));
  return <Popover className="year-picker w-[min(var(--size-year-picker-width),90%)] rounded-2xl p-3" label={t('choose_year')}>
    <NavigationGroup className="justify-between text-[length:var(--font-size-13)] font-bold">
      <ArrowButton direction="previous" label={t('previous_years')} disabled={range === 1} onClick={() => setRange(Math.max(1, range - 9))}/>
      <NavigationValue className="w-auto flex-1 whitespace-nowrap">{range} – {range + 8}</NavigationValue>
      <ArrowButton direction="next" label={t('next_years')} disabled={range === 9991} onClick={() => setRange(Math.min(9991, range + 9))}/>
    </NavigationGroup>
    <div className="grid grid-cols-3 gap-1">{Array.from({length: 9}, (_, index) => {
      const value = range + index, stored = years[value];
      const hasData = stored && (stored.title || Object.values(stored.sectors).some(sector => sector.title || sector.items.some(item => item.text)));
      return <Button key={value} className={`relative min-h-11 rounded-[10px] border-0 text-[length:var(--font-size-15)] transition-colors duration-150 aria-[current=date]:shadow-(--shadow-current-year-light) dark:aria-[current=date]:shadow-(--shadow-current-year-dark) ${value === year ? 'bg-primary-surface text-primary-text' : 'bg-transparent active:bg-menu-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-menu-hover'} ${hasData ? 'after:absolute after:inset-x-0 after:bottom-0 after:content-["•"]' : ''}`}
        aria-current={value === new Date().getFullYear() ? 'date' : undefined} onClick={() => onSelect(value)}>{value}</Button>;
    })}</div>
  </Popover>;
}
