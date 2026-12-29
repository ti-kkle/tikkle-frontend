'use client';

import {useRef, useState, type CSSProperties} from 'react';
import {NextIntlClientProvider, useTranslations} from 'next-intl';
import ko from '../../../../messages/ko.json';
import en from '../../../../messages/en.json';
import {NavigationGroup, NavigationValue} from '@/components/ui/navigation';
import {Button} from '@/components/ui/button';
import {ArrowButton} from '@/components/ui/arrow-button';
import {Toast, useToast} from '@/components/ui/toast';
import {ResetYearDialog} from '@/features/settings/reset-year-dialog';
import {SettingsPopover} from '@/features/settings/settings-popover';
import {useAppearance} from '@/features/settings/use-appearance';
import {SharePopover} from '@/features/sharing/share-popover';
import {CopyLinkDialog} from '@/features/sharing/copy-link-dialog';
import {BackupInput} from '@/features/sharing/backup-input';
import {downloadBackup, mergeBackup} from '@/features/sharing/backup';
import {useSharedSnapshot} from '@/features/sharing/use-shared-snapshot';
import {useSharingActions} from '@/features/sharing/use-sharing-actions';
import {useMandalartStorage} from '../hooks/use-mandalart-storage';
import {useWideLayout} from '../hooks/use-wide-layout';
import {useEditorPopover} from '../hooks/use-editor-popover';
import {createYear, getCell, setCell, toggleGoal} from '../model/mandalart';
import {resolvePalette, textColor, saveCustomPalette, deleteCustomPalette} from '../model/custom-palettes';
import type {EditorTarget, Snapshot, StoredState, YearData} from '../model/types';
import {GoalGrid} from './goal-grid';
import {GoalEditor} from './goal-editor';
import {MandalartHeader} from './mandalart-header';

type Storage = ReturnType<typeof useMandalartStorage>;

export function MandalartApp() {
  const storage = useMandalartStorage();
  const shared = useSharedSnapshot();
  const {notice, notify, dismiss} = useToast();
  if (!storage.store) return <div id="app"><main className="main" aria-busy="true"><p className="text-sm text-neutral-500" role="status">만다라트를 불러오는 중…</p></main></div>;
  return <NextIntlClientProvider locale={storage.store.locale} messages={storage.store.locale === 'ko' ? ko : en} timeZone="Asia/Seoul">
    <EditorApp key={shared.hash} {...storage} store={storage.store} snapshot={shared.snapshot} invalidShare={shared.invalid} notify={notify}/>
    {notice && <Toast notice={notice} onDismiss={dismiss}/>}
  </NextIntlClientProvider>;
}

function EditorApp({store, update, updateYear, restore, blocked, error, snapshot, invalidShare, notify}: Storage & {
  store: StoredState; snapshot: Snapshot | null; invalidShare: boolean; notify: (key: string) => void;
}) {
  const t = useTranslations();
  const [year, setYear] = useState(() => snapshot?.year || new Date().getFullYear());
  const [sector, setSector] = useState(0);
  const [full, setFull] = useState(true);
  const [resetYear, setResetYear] = useState<number | null>(null);
  const [target, setTarget] = useState<EditorTarget | null>(null);
  const {popup, closePopup, togglePopup} = useEditorPopover();
  const fileInput = useRef<HTMLInputElement>(null);
  const wide = useWideLayout();
  const fullView = wide || full;
  const data = snapshot?.data || store.years[year] || createYear();
  const readOnly = Boolean(snapshot) || blocked;
  const palette = resolvePalette(data);
  const style = {'--core-color': palette.core, '--title-color': palette.title, ...(data.customPalette ? {'--custom-core-text': textColor(palette.core), '--custom-title-text': textColor(palette.title)} : {})} as CSSProperties;
  const actions = useSharingActions(year, data, notify);
  useAppearance(store.locale, store.theme);

  function change(fn: (current: YearData) => YearData) {if (!readOnly) updateYear(year, fn);}
  function openEditor(next: EditorTarget) {
    if (blocked) {notify('storage_unavailable'); return;}
    if (snapshot) {notify('this_is_a_shared_view_create_your_own_to_edit'); return;}
    closePopup(); setTarget(next);
  }
  function chooseYear(next: number) {setYear(Math.max(1, Math.min(9999, next))); closePopup();}
  function moveSector(direction: -1 | 1) {setSector(current => (current + direction + 9) % 9); closePopup();}
  const sectorTitle = fullView ? t('all_goals') : sector === 4 ? String(year)
    : getCell(data, sector, 4).text || `${t('sector')} ${sector + 1}`;
  const alertKey = blocked ? 'storage_unavailable' : error === 'write'
    ? 'storage_is_full_export_your_goals' : invalidShare ? 'invalid_share_link' : null;

  return <>
    <div id="app" style={style}><main className={`main ${fullView ? 'full' : ''}`}>
      {alertKey && <p className="mb-4 text-[length:var(--font-size-14)] text-(--color-red-600) dark:text-(--color-red-200)" role="alert">{t(alertKey)}</p>}
      <MandalartHeader year={year} title={data.title} years={store.years} readOnly={readOnly} popup={popup}
        onYear={chooseYear} onTitle={() => openEditor('annual')} onToggle={togglePopup}/>
      <div className="board-workspace">
      {!wide && <div className="flex h-11 w-[min(100%,var(--rendered-board-width,100%))] shrink-0 items-center justify-between gap-2.5"><div className="flex min-w-0 items-center gap-0.5">
        <Button className="m-0 line-clamp-2 max-h-11 min-h-11 min-w-0 self-center border-0 bg-transparent p-0 text-left text-base leading-[1.3] font-bold [overflow-wrap:anywhere] disabled:cursor-default disabled:opacity-100" disabled={full || sector === 4} onClick={() => openEditor({group: sector, index: 4})}>{sectorTitle}</Button>
      </div><div className="flex h-9 w-28 shrink-0 items-center rounded-full bg-(--color-gray-110) p-[3px] dark:bg-(--color-slate-850)" role="group" aria-label={t('view_mode')}>
        <Button className="relative h-[30px] flex-1 rounded-full border-0 bg-transparent px-1.5 py-0 text-[length:var(--font-size-12)] font-medium text-(--color-gray-500) before:absolute before:inset-x-0 before:-inset-y-[7px] before:content-[''] aria-pressed:bg-white aria-pressed:text-(--color-gray-950) aria-pressed:shadow-(--shadow-selected-control) dark:aria-pressed:bg-(--color-slate-600) dark:aria-pressed:text-white" aria-pressed={full} onClick={() => {setFull(true); closePopup();}}>{t('full_view')}</Button>
        <Button className="relative h-[30px] flex-1 rounded-full border-0 bg-transparent px-1.5 py-0 text-[length:var(--font-size-12)] font-medium text-(--color-gray-500) before:absolute before:inset-x-0 before:-inset-y-[7px] before:content-[''] aria-pressed:bg-white aria-pressed:text-(--color-gray-950) aria-pressed:shadow-(--shadow-selected-control) dark:aria-pressed:bg-(--color-slate-600) dark:aria-pressed:text-white" aria-pressed={!full} onClick={() => {setFull(false); closePopup();}}>{t('sector_view')}</Button>
      </div></div>}
      <GoalGrid data={data} year={year} full={fullView} sector={sector} onSwipe={moveSector} onCell={(group, index) => {
        if (fullView && !wide) {setSector(group); setFull(false); closePopup();}
        else openEditor({group, index});
      }}/>
      {!wide && <div className="grid-footer" aria-hidden={fullView || undefined}>{!fullView && <NavigationGroup>
        <ArrowButton direction="previous" label={t('previous_sector')} onClick={() => moveSector(-1)}/>
        <NavigationValue className="text-[length:var(--font-size-12)] leading-5 text-control" role="status" aria-live="polite" aria-atomic="true">{sector + 1} / 9</NavigationValue>
        <ArrowButton direction="next" label={t('next_sector')} onClick={() => moveSector(1)}/>
      </NavigationGroup>}</div>}
      </div>
      {snapshot && <Button className="shared-exit mt-4 text-sm text-neutral-500 underline" onClick={() => {location.hash = '';}}>{t('create_own')}</Button>}
      {popup === 'settings' && <SettingsPopover store={store} palette={data.palette} readOnly={readOnly}
        onLocale={locale => update(current => ({...current, locale}))} onTheme={theme => update(current => ({...current, theme}))}
        onPalette={palette => change(current => {const next = {...current, palette}; delete next.customPalette; return next;})}
        customPalette={data.customPalette}
        onCustomSelect={customPalette => change(current => ({...current, customPalette}))}
        onCustomSave={customPalette => {if (!readOnly) update(current => saveCustomPalette(current, year, customPalette));}}
        onCustomDelete={id => {if (!readOnly) update(current => deleteCustomPalette(current, id));}} onClose={closePopup}
        onReset={() => {if (!readOnly) {setResetYear(year); closePopup();}}}/>}
      {popup === 'share' && <SharePopover visibility={data.visibility} readOnly={readOnly}
        onVisibility={visibility => change(current => ({...current, visibility}))}
        onPNG={() => {closePopup(); void actions.savePNG();}} onShare={() => void actions.share()}
        onBackup={() => {downloadBackup(store); closePopup();}} onImport={() => fileInput.current?.click()}/>}
      <BackupInput inputRef={fileInput} current={store} disabled={readOnly} notify={notify} onImport={incoming => {
        const saved = restore(current => mergeBackup(current, incoming));
        if (saved) {
          const years = Object.keys(incoming.years).map(Number);
          chooseYear(years.includes(year) ? year : Math.max(...years));
        }
        return saved;
      }}/>
      <footer className="mt-0 flex shrink-0 flex-col items-center justify-center gap-0.5 pt-3 text-center text-[length:var(--font-size-10)] leading-[14px] text-(--color-gray-450) min-[600px]:row-start-4 min-[600px]:self-end min-[600px]:p-0 [&>small]:[font-size:inherit] [&>small]:whitespace-nowrap [&>a]:text-inherit [&>a]:no-underline [&>a:hover]:underline [&>a:focus-visible]:outline-[3px] [&>a:focus-visible]:outline-offset-[3px] [&>a:focus-visible]:outline-(--color-focus-blue)">
        <small>© {new Date().getFullYear()} tikkle. All rights reserved.</small>
        <a href="mailto:0123suh@gmail.com">0123suh@gmail.com</a>
      </footer>
    </main></div>
    {target && <GoalEditor target={target} data={data} style={style}
      onText={value => change(current => target === 'annual' ? {...current, title: value} : setCell(current, target.group, target.index, value))}
      onToggle={() => {if (target !== 'annual') change(current => toggleGoal(current, target.group, target.index));}}
      onNavigate={setTarget} onClose={() => setTarget(null)}/>}
    {resetYear !== null && <ResetYearDialog year={resetYear} disabled={readOnly} onClose={() => setResetYear(null)}
      onBackup={() => downloadBackup({...store, years: {[resetYear]: store.years[resetYear] || createYear()}})}
      onReset={() => {
        if (readOnly) return;
        const saved = restore(current => {
          const previous = current.years[resetYear] || createYear();
          return {...current, years: {...current.years, [resetYear]: {
            ...createYear(), palette: previous.palette, visibility: previous.visibility, ...(previous.customPalette ? {customPalette: previous.customPalette} : {})
          }}};
        });
        if (saved) {setResetYear(null); notify('year_reset');}
        else notify('reset_failed');
      }}/>}
    {actions.copyURL && <CopyLinkDialog url={actions.copyURL} onClose={actions.closeCopy}/>}
  </>;
}
