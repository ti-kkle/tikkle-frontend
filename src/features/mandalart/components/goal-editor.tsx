'use client';

import {useLayoutEffect, useRef, type CSSProperties} from 'react';
import {useTranslations} from 'next-intl';
import {ArrowButton} from '@/components/ui/arrow-button';
import {Button} from '@/components/ui/button';
import {PopupHeader} from '@/components/ui/popup-header';
import {NavigationGroup, NavigationValue} from '@/components/ui/navigation';
import {Modal} from '@/components/ui/modal';
import {adjacentCell, canComplete, getCell} from '../model/mandalart';
import type {EditorTarget, YearData} from '../model/types';

interface Props {
  target: EditorTarget;
  data: YearData;
  onText: (value: string) => void;
  onToggle: () => void;
  onNavigate: (target: EditorTarget) => void;
  onClose: () => void;
  style?: CSSProperties;
}

export function GoalEditor({target, data, onText, onToggle, onNavigate, onClose, style}: Props) {
  const t = useTranslations();
  const field = useRef<HTMLTextAreaElement>(null);
  const annual = target === 'annual';
  const item = annual ? {text: data.title, done: false} : getCell(data, target.group, target.index);
  const action = !annual && target.group !== 4 && target.index !== 4;
  const title = annual ? t('goals_for_the_year') : action
    ? `${getCell(data, target.group, 4).text || t('sector')} · ${t('action_item')}`
    : t('sector_title');
  const previous = annual ? null : adjacentCell(target, -1);
  const next = annual ? null : adjacentCell(target, 1);
  const identity = annual ? 'annual' : `${target.group}-${target.index}`;

  useLayoutEffect(() => {
    if (field.current && document.activeElement !== field.current) field.current.focus({preventScroll: true});
    field.current?.setSelectionRange(field.current.value.length, field.current.value.length);
  }, [identity]);

  return <Modal variant="sheet" labelledBy="editor-title" initialFocus={field} onClose={onClose} style={style}>
      <PopupHeader title={title} titleId="editor-title" closeLabel={t('close')} onClose={onClose}/>
      <textarea ref={field} className={`block min-h-0 max-h-[140px] w-full flex-[0_1_auto] resize-none scroll-m-0 overflow-y-auto rounded-none border-0 bg-transparent px-0 pt-2.5 pb-3.5 text-[length:var(--font-size-18)] leading-[1.5] text-menu-text outline-none placeholder:text-control placeholder:text-[length:inherit] dark:placeholder:text-menu-muted min-[600px]:min-h-[140px] min-[600px]:max-h-[220px] min-[600px]:pt-3.5 min-[600px]:pb-[18px] min-[600px]:leading-[1.7] ${action ? 'h-[110px]' : 'h-[78px]'}`} maxLength={160} rows={action ? 3 : 2} value={item.text}
        aria-label={title} placeholder={t(annual ? 'core_goal_hint' : action ? 'action_item_hint' : 'sector_title_hint')}
        onChange={event => onText(event.target.value)}/>
      {action && <div className="flex shrink-0 items-center justify-between pt-3 pb-4 text-[length:var(--font-size-13)] text-menu-muted"><span>{t('achieved')}</span>
        <Button className="relative h-[23px] w-[38px] shrink-0 rounded-full border-0 bg-(--color-gray-175) p-[3px] before:absolute before:-inset-x-[3px] before:-inset-y-2.5 before:content-[''] aria-checked:bg-(--core-color) disabled:cursor-default disabled:opacity-40 dark:bg-(--color-slate-550) dark:aria-checked:bg-(--color-success-muted) [&>i]:block [&>i]:size-[17px] [&>i]:rounded-full [&>i]:bg-white [&>i]:shadow-(--shadow-switch-thumb) [&>i]:transition-transform [&>i]:duration-150 aria-checked:[&>i]:translate-x-[15px]" role="switch" aria-label={t('achieved')} aria-checked={item.done}
          disabled={!canComplete(target.group, target.index, item.text)}
          onPointerDown={event => event.preventDefault()} onClick={onToggle}><i/></Button>
      </div>}
      <footer className="flex shrink-0 items-center justify-between gap-4 border-t border-menu-border pt-2 min-[600px]:pt-3"><NavigationGroup className="translate-x-(--offset-back-navigation)">
        {!annual && <><ArrowButton direction="previous" label={t('previous_cell')} disabled={!previous}
          onPointerDown={event => event.preventDefault()} onClick={() => previous && onNavigate(previous)}/>
          <NavigationValue className="text-[length:var(--font-size-12)] leading-5 text-control" aria-live="polite" aria-atomic="true">{target.index + 1} / 9</NavigationValue>
          <ArrowButton direction="next" label={t('next_cell')} disabled={!next}
            onPointerDown={event => event.preventDefault()} onClick={() => next && onNavigate(next)}/></>}
      </NavigationGroup><Button variant="primary" onClick={onClose}>{t('done')}</Button></footer>
  </Modal>;
}
