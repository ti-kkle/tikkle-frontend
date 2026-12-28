'use client';

import {useLayoutEffect, useRef, type CSSProperties} from 'react';
import {useTranslations} from 'next-intl';
import {ArrowButton} from '@/components/ui/arrow-button';
import {Button} from '@/components/ui/button';
import {PopupHeader} from '@/components/ui/popup-header';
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
      <div className="sheet-handle" aria-hidden="true"/>
      <PopupHeader title={title} titleId="editor-title" closeLabel={t('close')} onClose={onClose}/>
      <textarea ref={field} className={`sheet-input ${action ? 'sheet-input-action' : 'sheet-input-title'}`} maxLength={160} rows={action ? 3 : 2} value={item.text}
        aria-label={title} placeholder={t(annual ? 'core_goal_hint' : action ? 'action_item_hint' : 'sector_title_hint')}
        onChange={event => onText(event.target.value)}/>
      {action && <div className="completion-control"><span>{t('achieved')}</span>
        <Button className="completion-switch" role="switch" aria-label={t('achieved')} aria-checked={item.done}
          disabled={!canComplete(target.group, target.index, item.text)}
          onPointerDown={event => event.preventDefault()} onClick={onToggle}><i/></Button>
      </div>}
      <footer className="sheet-footer"><div className="sheet-meta nav-control">
        {!annual && <><ArrowButton direction="previous" label={t('previous_cell')} disabled={!previous}
          onPointerDown={event => event.preventDefault()} onClick={() => previous && onNavigate(previous)}/>
          <span className="input-position nav-value" aria-live="polite" aria-atomic="true">{target.index + 1} / 9</span>
          <ArrowButton direction="next" label={t('next_cell')} disabled={!next}
            onPointerDown={event => event.preventDefault()} onClick={() => next && onNavigate(next)}/></>}
      </div><Button variant="primary" className="sheet-done" onClick={onClose}>{t('done')}</Button></footer>
  </Modal>;
}
