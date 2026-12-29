'use client';

import {useTranslations} from 'next-intl';
import {NavigationGroup} from '@/components/ui/navigation';
import {Button} from '@/components/ui/button';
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
    <div className="flex w-[min(100%,max(240px,var(--rendered-board-width,100%)))] max-w-full shrink-0 items-center gap-0 self-center justify-self-center p-0 min-[600px]:row-start-1"><NavigationGroup className="m-0 translate-x-(--offset-year-navigation) min-[600px]:col-start-2">
      <ArrowButton direction="previous" label={t('previous_year')} disabled={readOnly || year === 1} onClick={() => onYear(year - 1)}/>
      <Button className="m-0 flex min-h-(--control-size) min-w-16 items-center justify-center border-0 bg-transparent p-0 text-center text-[length:var(--font-size-26)] leading-none font-bold tracking-normal tabular-nums" data-popup="years" aria-expanded={popup === 'years'} disabled={readOnly} onClick={() => onToggle('years')}>{year}</Button>
      <ArrowButton direction="next" label={t('next_year')} disabled={readOnly || year === 9999} onClick={() => onYear(year + 1)}/>
    </NavigationGroup><div className="ml-auto flex translate-x-(--offset-header-tools) items-center gap-0 min-[600px]:col-start-3 min-[600px]:justify-self-end">
      <Button className="grid size-(--control-size) shrink-0 place-items-center rounded-[50%] border-0 bg-transparent p-0 text-control shadow-none [&>.icon]:size-[17px] [&>.icon]:stroke-[1.6]" data-popup="share" aria-label={t('save_and_share')} aria-expanded={popup === 'share'} onClick={() => onToggle('share')}><Icon name="share"/></Button>
      <Button className="grid size-(--control-size) shrink-0 place-items-center border-0 bg-transparent p-0 text-control shadow-none [&>.icon]:size-[17px] [&>.icon]:stroke-[1.6]" data-popup="settings" aria-label={t('settings')} aria-expanded={popup === 'settings'} onClick={() => onToggle('settings')}><Icon name="settings"/></Button>
    </div></div>
    <Button className={`relative mt-1 flex shrink-0 items-center gap-1.5 self-start border-0 bg-transparent py-2 pr-2 pl-0 text-left text-[length:var(--font-size-13)] text-(--color-gray-450) [overflow-wrap:anywhere] dark:text-(--color-gray-400) min-[600px]:row-start-2 min-[600px]:mt-0 min-[600px]:self-center min-[600px]:justify-self-start min-[600px]:p-0 ${title.trim() ? 'ml-[calc((100%_-_min(100%,var(--rendered-board-width,100%)))/2)] max-w-[min(100%,var(--rendered-board-width,100%))]' : 'ml-[calc((100%_-_min(100%,var(--rendered-board-width,100%)))/2_+_18px)] max-w-[calc(min(100%,var(--rendered-board-width,100%))_-_18px)]'}`} onClick={onTitle}>
      {!title.trim() && <span className="absolute top-1/2 -left-[19px] inline-flex -translate-y-1/2 items-center [&>.icon]:size-[13px] [&>.icon]:stroke-[1.6]" aria-hidden="true"><Icon name="pen"/></span>}
      <span className="line-clamp-2 text-left">{title || t('goals_for_the_year')}</span>
    </Button>
    {popup === 'years' && <YearPicker year={year} years={years} onSelect={onYear}/>}
  </>;
}
