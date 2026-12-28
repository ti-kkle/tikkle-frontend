import {migrateStorage, normalizeYear} from '../src/features/mandalart/storage/migrate';
import {describe, expect, it} from 'vitest';
import {adjacentCell, createYear, getCell, setCell, toggleGoal} from '../src/features/mandalart/model/mandalart';
import {decodeSnapshot, encodeSnapshot} from '../src/features/sharing/snapshot';
import {mergeBackup, parseBackup} from '../src/features/sharing/backup';

function legacy() {
  return {title: '2027 계획', public: true, palette: 'sage', cells: Array.from({length: 9}, () => Array.from({length: 9}, () => ({text: '', done: false})))};
}

describe('legacy data migration', () => {
  it('preserves years, language, theme, palette, titles and completion', () => {
    const old = legacy();
    old.cells[0][4].text = '건강'; old.cells[4][0].text = '건강';
    old.cells[0][0] = {text: '매일 걷기', done: true};
    old.cells[0][1] = {text: '', done: true};
    const state = migrateStorage({years: {2027: old}, lang: 'ko', theme: 'dark'});
    expect(state.locale).toBe('ko'); expect(state.theme).toBe('dark');
    expect(state.years[2027].title).toBe(old.title);
    expect(state.years[2027].palette).toBe('sage');
    expect(state.years[2027].visibility).toBe('unlisted');
    expect(getCell(state.years[2027], 0, 0)).toEqual({text: '매일 걷기', done: true});
    expect(getCell(state.years[2027], 0, 1).done).toBe(false);
    expect(getCell(state.years[2027], 4, 0).text).toBe('건강');
  });
  it('uses central title if the legacy outer title was empty', () => {
    const old = legacy(); old.cells[4][2].text = '일';
    expect(getCell(normalizeYear(old), 2, 4).text).toBe('일');
  });
  it('keeps years independent and resolves supported browser languages', () => {
    const state = migrateStorage({years: {2026: legacy(), 2027: legacy()}}, ['ja-JP', 'ko-KR']);
    state.years[2026] = setCell(state.years[2026], 0, 0, '다른 내용');
    expect(getCell(state.years[2027], 0, 0).text).toBe('');
    expect(state.locale).toBe('ko');
  });
});

describe('goals', () => {
  it('uses one title for the central and outer sector without mutating old state', () => {
    const original = createYear(); const next = setCell(original, 4, 0, '건강');
    expect(getCell(next, 0, 4).text).toBe('건강');
    expect(getCell(original, 0, 4).text).toBe('');
    expect(getCell(setCell(next, 0, 4, '운동'), 4, 0).text).toBe('운동');
  });
  it('only completes nonempty action items, records time and clears completion on deletion', () => {
    const year = setCell(createYear(), 0, 0, '걷기');
    const completed = toggleGoal(year, 0, 0);
    expect(getCell(completed, 0, 0).done).toBe(true);
    expect(getCell(completed, 0, 0).completedAt).toBeTruthy();
    expect(getCell(toggleGoal(completed, 0, 0), 0, 0).done).toBe(false);
    expect(getCell(setCell(completed, 0, 0, ' '), 0, 0).done).toBe(false);
    expect(toggleGoal(year, 0, 4)).toBe(year);
    expect(toggleGoal(year, 4, 0)).toBe(year);
    expect(toggleGoal(year, 0, 1)).toBe(year);
  });
  it('preserves completion when changing palettes', () => {
    const year = toggleGoal(setCell(createYear(), 0, 0, '독서'), 0, 0);
    expect(normalizeYear({...year, palette: 'blue'}).sectors[0].items[0].done).toBe(true);
  });
  it('skips the sector title when navigating and stops at each end', () => {
    expect(adjacentCell({group: 0, index: 3}, 1)).toEqual({group: 0, index: 5});
    expect(adjacentCell({group: 0, index: 5}, -1)).toEqual({group: 0, index: 3});
    expect(adjacentCell({group: 0, index: 0}, -1)).toBeNull();
    expect(adjacentCell({group: 0, index: 8}, 1)).toBeNull();
  });
});

describe('snapshots and backups', () => {
  it('omits empty cells and repeated keys while retaining existing v2 links', () => {
    const data = setCell(createYear(), 0, 0, '매일 걷기');
    const old = btoa(Array.from(new TextEncoder().encode(JSON.stringify({year: 2027, data})), c => String.fromCharCode(c)).join(''));
    const compact = encodeSnapshot(2027, data);
    expect(compact.length).toBeLessThan(old.length / 4);
    expect(decodeSnapshot(`#share=${old}`)?.data).toEqual(decodeSnapshot(`#share=${compact}`)?.data);
  });

  it('round trips Unicode, multiline content and completion without sharing user settings', () => {
    const data = toggleGoal(setCell(createYear(), 0, 0, '한글 🎯\n둘째 줄'), 0, 0);
    const decoded = decodeSnapshot(`#share=${encodeSnapshot(2027, data)}`);
    expect(decoded?.data).toEqual(normalizeYear(data)); expect(decoded?.year).toBe(2027);
    expect(decodeSnapshot('')).toBeNull();
  });
  it('accepts legacy snapshot URLs', () => {
    const data = legacy(); data.cells[0][0] = {text: '걷기', done: true};
    const encoded = btoa(Array.from(new TextEncoder().encode(JSON.stringify({year: 2027, data})), c => String.fromCharCode(c)).join(''));
    expect(decodeSnapshot(`#share=${encoded}`)?.data.sectors[0].items[0].done).toBe(true);
  });
  it('rejects malformed and excessive snapshot payloads', () => {
    expect(() => decodeSnapshot('#share=bad')).toThrow();
    expect(() => decodeSnapshot('#share=' + 'a'.repeat(200_000))).toThrow();
  });
  it('restores conflicting backup years and preserves unrelated local years and preferences', () => {
    const current = migrateStorage({years: {2025: createYear(), 2027: {...createYear(), title: '현재'}}, locale: 'ko', theme: 'dark'});
    const incoming = parseBackup(JSON.stringify({...current, years: {2026: createYear(), 2027: {...createYear(), title: '백업'}}}));
    const merged = mergeBackup(current, incoming);
    expect(merged.years[2027].title).toBe('백업'); expect(merged.years[2026]).toBeDefined();
    expect(merged.years[2025]).toEqual(current.years[2025]);
    expect(merged.theme).toBe('dark'); expect(merged.locale).toBe('ko');
    expect(() => parseBackup('{"years":{}}')).toThrow();
  });
});
