// @vitest-environment jsdom
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {act, cleanup, fireEvent, render, renderHook, screen, waitFor} from '@testing-library/react';
import {useState} from 'react';
import {NextIntlClientProvider} from 'next-intl';
import ko from '../messages/ko.json';
import {CopyLinkDialog} from '../src/features/sharing/copy-link-dialog';
import {MandalartApp} from '../src/features/mandalart/components/mandalart-app';
import {CustomPaletteActions} from '../src/features/settings/custom-palette-actions';
import * as backup from '../src/features/sharing/backup';
import {useMandalartStorage} from '../src/features/mandalart/hooks/use-mandalart-storage';
import {useSharedSnapshot} from '../src/features/sharing/use-shared-snapshot';
import {encodeSnapshot} from '../src/features/sharing/snapshot';
import {createYear, setCell} from '../src/features/mandalart/model/mandalart';
import {migrateStorage} from '../src/features/mandalart/storage/migrate';
import {STORAGE_KEY, RESTORE_POINT_KEY} from '../src/features/mandalart/storage/local';

beforeEach(() => {
  localStorage.clear();
  history.replaceState(null, '', '/');
  vi.stubGlobal('matchMedia', vi.fn(() => ({matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn()})));
});
afterEach(() => {cleanup(); vi.unstubAllGlobals();});

describe('browser storage subscription', () => {
  it('updates every mounted consumer after local edits and remote deletion', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrateStorage({years: {2027: createYear()}})));
    const first = renderHook(() => useMandalartStorage());
    const second = renderHook(() => useMandalartStorage());
    act(() => first.result.current.updateYear(2027, year => ({...year, title: 'Shared state'})));
    expect(second.result.current.store?.years[2027].title).toBe('Shared state');
    act(() => {
      localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new StorageEvent('storage', {key: STORAGE_KEY, newValue: null, storageArea: localStorage}));
    });
    expect(first.result.current.store?.years).toEqual({});
    expect(second.result.current.store?.years).toEqual({});
  });

  it('handles localStorage.clear events and ignores sessionStorage events', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrateStorage({years: {2027: createYear()}})));
    const {result} = renderHook(() => useMandalartStorage());
    act(() => window.dispatchEvent(new StorageEvent('storage', {key: STORAGE_KEY, newValue: null, storageArea: sessionStorage})));
    expect(result.current.store?.years[2027]).toBeDefined();
    act(() => {
      localStorage.clear();
      window.dispatchEvent(new StorageEvent('storage', {key: null, storageArea: localStorage}));
    });
    expect(result.current.store?.years).toEqual({});
  });
});

function DialogHarness() {
  const [open, setOpen] = useState(false);
  return <NextIntlClientProvider locale="ko" messages={ko} timeZone="Asia/Seoul">
    <div id="app"><button onClick={() => setOpen(true)}>Open copy</button></div>
    {open && <CopyLinkDialog url="https://example.test/#share=test" onClose={() => setOpen(false)}/>}
  </NextIntlClientProvider>;
}

describe('shared modal keyboard behavior', () => {
  it('opens palette actions from the keyboard and restores focus after Escape', () => {
    const onEdit = vi.fn(), onDelete = vi.fn();
    render(<NextIntlClientProvider locale="ko" messages={ko} timeZone="Asia/Seoul">
      <CustomPaletteActions name="Test" onEdit={onEdit} onDelete={onDelete}/>
    </NextIntlClientProvider>);
    const trigger = screen.getByRole('button', {name: 'Test 메뉴'});
    trigger.focus();
    fireEvent.keyDown(trigger, {key: 'ArrowDown'});
    const edit = screen.getByRole('menuitem', {name: 'Test 수정'});
    const remove = screen.getByRole('menuitem', {name: 'Test 삭제'});
    expect(document.activeElement).toBe(edit);
    fireEvent.keyDown(edit, {key: 'ArrowDown'});
    expect(document.activeElement).toBe(remove);
    fireEvent.keyDown(remove, {key: 'Escape'});
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(onEdit).not.toHaveBeenCalled(); expect(onDelete).not.toHaveBeenCalled();
  });

  it('tracks the visible viewport when the keyboard opens, pans and closes', () => {
    const viewport = Object.assign(new EventTarget(), {height: 700, offsetTop: 0});
    vi.stubGlobal('visualViewport', viewport);
    vi.stubGlobal('innerHeight', 700);
    vi.stubGlobal('scrollY', 0);
    vi.stubGlobal('scrollTo', vi.fn());
    vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1));
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    render(<DialogHarness/>);
    fireEvent.click(screen.getByRole('button', {name: 'Open copy'}));
    const overlay = screen.getByRole('dialog').parentElement!;
    expect(overlay.style.height).toBe('700px');
    act(() => {
      viewport.height = 350;
      viewport.offsetTop = 40;
      viewport.dispatchEvent(new Event('resize'));
    });
    expect(overlay.style.position).toBe('fixed');
    expect(document.body.style.position).toBe('fixed');
    expect(overlay.style.top).toBe('40px');
    expect(overlay.style.height).toBe('350px');
    expect(overlay.dataset.keyboard).toBe('true');
    vi.stubGlobal('scrollY', 20);
    act(() => window.dispatchEvent(new Event('scroll')));
    expect(overlay.style.top).toBe('40px');
    act(() => {
      viewport.height = 700;
      viewport.offsetTop = 0;
      viewport.dispatchEvent(new Event('resize'));
    });
    expect(overlay.dataset.keyboard).toBe('false');
    expect(overlay.style.height).toBe('700px');
  });

  it('focuses the field, traps Tab, makes background inert and restores focus after Escape', async () => {
    render(<DialogHarness/>);
    const trigger = screen.getByRole('button', {name: 'Open copy'});
    trigger.focus(); fireEvent.click(trigger);
    const field = screen.getByRole('textbox', {name: '만다라트 공유 링크'});
    const close = screen.getByRole('button', {name: '닫기'});
    expect(document.activeElement).toBe(field);
    expect(document.getElementById('app')?.inert).toBe(true);
    fireEvent.keyDown(field, {key: 'Tab', shiftKey: true});
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(close, {key: 'Tab'});
    expect(document.activeElement).toBe(field);
    fireEvent.keyDown(field, {key: 'Escape', isComposing: true});
    expect(screen.queryByRole('dialog')).not.toBeNull();
    fireEvent.keyDown(field, {key: 'Escape'});
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(trigger));
    expect(document.getElementById('app')?.inert).toBe(false);
  });
});

describe('editor and shared snapshot integration', () => {
  it('creates a named palette, cancels edits, selects a built-in palette and confirms deletion', () => {
    const year = new Date().getFullYear();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrateStorage({locale: 'ko', years: {[year]: createYear()}})));
    render(<MandalartApp/>);
    fireEvent.click(screen.getByRole('button', {name: '설정'}));
    fireEvent.click(screen.getByRole('button', {name: /^팔레트/}));
    fireEvent.click(screen.getByRole('button', {name: /내 팔레트 만들기/}));
    const name = screen.getByRole('textbox', {name: '팔레트 이름'});
    const core = screen.getByLabelText('핵심 목표 색');
    expect(name.compareDocumentPosition(core) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.change(name, {target: {value: 'My test palette'}});
    fireEvent.change(core, {target: {value: '#ffffff'}});
    fireEvent.click(screen.getByRole('button', {name: '저장'}));
    let saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.customPalettes[0].name).toBe('My test palette');
    expect(saved.years[year].customPalette.core).toBe('#ffffff');
    expect(screen.getByRole('radio', {name: 'My test palette'}).getAttribute('aria-checked')).toBe('true');
    fireEvent.click(screen.getByRole('button', {name: 'My test palette 메뉴'}));
    fireEvent.click(screen.getByRole('menuitem', {name: 'My test palette 수정'}));
    fireEvent.change(screen.getByRole('textbox', {name: '팔레트 이름'}), {target: {value: 'Discard me'}});
    fireEvent.click(screen.getByRole('button', {name: '취소'}));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).customPalettes[0].name).toBe('My test palette');
    fireEvent.click(screen.getByRole('radio', {name: '블루'}));
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.years[year].palette).toBe('blue');
    expect(saved.years[year].customPalette).toBeUndefined();
    fireEvent.click(screen.getByRole('button', {name: 'My test palette 메뉴'}));
    fireEvent.click(screen.getByRole('menuitem', {name: 'My test palette 삭제'}));
    fireEvent.click(screen.getByRole('button', {name: '취소'}));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).customPalettes).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', {name: 'My test palette 메뉴'}));
    fireEvent.click(screen.getByRole('menuitem', {name: 'My test palette 삭제'}));
    fireEvent.click(screen.getByRole('button', {name: '삭제'}));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).customPalettes).toEqual([]);
  });

  it('keeps settings selection functional through the shared menu, header and option components', () => {
    const year = new Date().getFullYear();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrateStorage({locale: 'ko', years: {[year]: createYear()}})));
    render(<MandalartApp/>);
    fireEvent.click(screen.getByRole('button', {name: '설정'}));
    fireEvent.click(screen.getByRole('button', {name: /^언어/}));
    fireEvent.click(screen.getByRole('radio', {name: 'English'}));
    expect(screen.getByRole('radio', {name: 'English'}).getAttribute('aria-checked')).toBe('true');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).locale).toBe('en');
    fireEvent.click(screen.getByRole('radio', {name: '한국어'}));
    fireEvent.click(screen.getByRole('button', {name: '뒤로'}));
    fireEvent.click(screen.getByRole('button', {name: /^팔레트/}));
    fireEvent.click(screen.getByRole('radio', {name: '블루'}));
    expect(screen.getByRole('radio', {name: '블루'}).getAttribute('aria-checked')).toBe('true');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).years[year].palette).toBe('blue');
  });

  it('keeps action descriptions clickable and private share links disabled', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrateStorage({locale: 'ko'})));
    render(<MandalartApp/>);
    fireEvent.click(screen.getByRole('button', {name: '저장 및 공유'}));
    const description = screen.getByText('선택한 연도의 전체 만다라트를 저장해요.');
    const imageAction = screen.getByRole('button', {name: /전체 이미지 저장/});
    expect(description.closest('button')).toBe(imageAction);
    expect(screen.getByRole('button', {name: '링크 복사'}).hasAttribute('disabled')).toBe(true);
    expect(screen.getByRole('radio', {name: /전체 공개/}).hasAttribute('disabled')).toBe(true);
    fireEvent.click(screen.getByRole('radio', {name: /링크로 공유/}));
    expect(screen.getByRole('button', {name: '링크 복사'}).hasAttribute('disabled')).toBe(false);
  });

  it('preserves read-only restrictions on shared settings and visibility rows', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrateStorage({locale: 'ko'})));
    history.replaceState(null, '', `/#share=${encodeSnapshot(2027, createYear())}`);
    render(<MandalartApp/>);
    fireEvent.click(screen.getByRole('button', {name: '설정'}));
    expect(screen.getByRole('button', {name: /^팔레트/}).hasAttribute('disabled')).toBe(true);
    expect(screen.getByRole('button', {name: '선택한 연도 초기화'}).hasAttribute('disabled')).toBe(true);
    fireEvent.click(screen.getByRole('button', {name: '닫기'}));
    fireEvent.click(screen.getByRole('button', {name: '저장 및 공유'}));
    expect(screen.getAllByRole('radio').every(row => row.hasAttribute('disabled'))).toBe(true);
    expect(screen.queryByRole('button', {name: '백업 파일 저장 JSON'})).toBeNull();
  });

  it('backs up and resets only the selected year after confirmation, preserving preferences', () => {
    const year = new Date().getFullYear();
    const currentYear = {...setCell(createYear(), 0, 0, 'Keep until confirmed'), title: 'Annual goal', palette: 'blue' as const, visibility: 'unlisted' as const};
    const other = {...createYear(), title: 'Other year'};
    const current = migrateStorage({locale: 'ko', theme: 'dark', years: {[year]: currentYear, [year - 1]: other}});
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    const download = vi.spyOn(backup, 'downloadBackup').mockImplementation(() => {});
    render(<MandalartApp/>);
    fireEvent.click(screen.getByRole('button', {name: '설정'}));
    fireEvent.click(screen.getByRole('button', {name: '선택한 연도 초기화'}));
    expect(document.activeElement).toBe(screen.getByRole('button', {name: '취소'}));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).years[year].title).toBe('Annual goal');
    fireEvent.click(screen.getByRole('button', {name: /백업 파일 저장/}));
    expect(download).toHaveBeenCalledWith({...current, years: {[year]: current.years[year]}});
    expect(screen.getByRole('dialog')).toBeDefined();
    fireEvent.click(screen.getByRole('button', {name: '초기화'}));
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(migrateStorage(saved).years[year]).toEqual(migrateStorage({years: {[year]: {...createYear(), palette: 'blue', visibility: 'unlisted'}}}).years[year]);
    expect(saved.years[year - 1]).toEqual(current.years[year - 1]);
    expect(saved.locale).toBe('ko'); expect(saved.theme).toBe('dark');
    expect(screen.queryByRole('dialog')).toBeNull();
    download.mockRestore();
  });

  it('does not modify any data when a year reset is cancelled', () => {
    const year = new Date().getFullYear();
    const raw = JSON.stringify(migrateStorage({locale: 'ko', years: {[year]: {...createYear(), title: 'Keep me'}}}));
    localStorage.setItem(STORAGE_KEY, raw);
    render(<MandalartApp/>);
    fireEvent.click(screen.getByRole('button', {name: '설정'}));
    fireEvent.click(screen.getByRole('button', {name: '선택한 연도 초기화'}));
    fireEvent.click(screen.getByRole('button', {name: '취소'}));
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('confirms replacement of overlapping backup years and preserves dark mode and other years', async () => {
    const year = new Date().getFullYear();
    const current = migrateStorage({locale: 'ko', theme: 'dark', years: {
      [year]: {...createYear(), title: 'Current annual goal'}, 2025: {...createYear(), title: 'Keep this year'}
    }});
    const incoming = migrateStorage({locale: 'en', theme: 'light', years: {
      [year]: {...setCell(createYear(), 0, 0, 'Restored action'), title: 'Backup annual goal'}
    }});
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    render(<MandalartApp/>);
    const file = new File([JSON.stringify(incoming)], 'backup.json', {type: 'application/json'});
    Object.defineProperty(file, 'text', {value: async () => JSON.stringify(incoming)});
    fireEvent.change(screen.getByLabelText('백업 가져오기'), {target: {files: [file]}});
    await screen.findByRole('dialog', {name: '백업 적용'});
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).years[year].title).toBe('Current annual goal');
    fireEvent.click(screen.getByRole('button', {name: '백업 적용'}));
    await waitFor(() => expect(screen.queryByRole('dialog', {name: '백업 적용'})).toBeNull());
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.years[year].title).toBe('Backup annual goal');
    expect(saved.years[year].sectors[0].items[0].text).toBe('Restored action');
    expect(saved.years[2025].title).toBe('Keep this year');
    expect(saved.theme).toBe('dark'); expect(saved.locale).toBe('ko');
    expect(JSON.parse(localStorage.getItem(RESTORE_POINT_KEY)!)).toEqual(current);
  });

  it('keeps the existing data when backup replacement is cancelled', async () => {
    const current = migrateStorage({locale: 'ko', years: {2027: createYear()}});
    const raw = JSON.stringify(current);
    localStorage.setItem(STORAGE_KEY, raw);
    render(<MandalartApp/>);
    const file = new File([raw], 'backup.json', {type: 'application/json'});
    Object.defineProperty(file, 'text', {value: async () => raw});
    fireEvent.change(screen.getByLabelText('백업 가져오기'), {target: {files: [file]}});
    await screen.findByRole('dialog', {name: '백업 적용'});
    fireEvent.click(screen.getByRole('button', {name: '취소'}));
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw);
    expect(localStorage.getItem(RESTORE_POINT_KEY)).toBeNull();
  });

  it('starts in full view, lists full before sector and uses a neutral empty sector name', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrateStorage({locale: 'ko'})));
    render(<MandalartApp/>);
    const switcher = screen.getByRole('group', {name: '보기 방식'});
    expect([...switcher.querySelectorAll('button')].map(button => button.textContent)).toEqual(['전체', '영역']);
    expect(screen.getByRole('button', {name: '전체'}).getAttribute('aria-pressed')).toBe('true');
    expect(document.querySelectorAll('.cell')).toHaveLength(81);
    fireEvent.click(screen.getByRole('button', {name: '영역'}));
    expect(document.querySelectorAll('.cell')).toHaveLength(9);
    expect(screen.getByRole('button', {name: '영역 1'})).toBeDefined();
    expect(screen.queryByRole('button', {name: '건강'})).toBeNull();
  });

  it('saves multiline input immediately and skips the central title during navigation', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrateStorage({locale: 'ko'})));
    render(<MandalartApp/>);
    fireEvent.click(screen.getByRole('button', {name: '영역'}));
    const cell = document.querySelector<HTMLButtonElement>('[data-cell="0,3"]')!;
    cell.focus(); fireEvent.click(cell);
    const field = screen.getByRole('textbox');
    fireEvent.change(field, {target: {value: '한글 입력\n두 번째 줄'}});
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.years[new Date().getFullYear()].sectors[0].items[3].text).toBe('한글 입력\n두 번째 줄');
    fireEvent.click(screen.getByRole('button', {name: '다음 칸'}));
    expect(screen.getByText('6 / 9')).toBeDefined();
    fireEvent.click(screen.getByRole('button', {name: '완료'}));
    await waitFor(() => expect(document.activeElement).toBe(cell));
  });

  it('switches shared URLs without importing shared data into personal storage', () => {
    const raw = JSON.stringify(migrateStorage({years: {2026: createYear()}}));
    localStorage.setItem(STORAGE_KEY, raw);
    const {result} = renderHook(() => useSharedSnapshot());
    const data = setCell(createYear(), 0, 0, 'Read only');
    act(() => {
      history.replaceState(null, '', `/#share=${encodeSnapshot(2027, data)}`);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current.snapshot?.year).toBe(2027);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw);
    act(() => {history.replaceState(null, '', '/'); window.dispatchEvent(new HashChangeEvent('hashchange'));});
    expect(result.current.snapshot).toBeNull();
  });
});
