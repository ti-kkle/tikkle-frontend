import {describe, expect, it} from 'vitest';
import {createYear, setCell, toggleGoal} from '../src/features/mandalart/model/mandalart';
import {deleteCustomPalette, resolvePalette, saveCustomPalette, textColor} from '../src/features/mandalart/model/custom-palettes';
import {migrateStorage} from '../src/features/mandalart/storage/migrate';
import {mergeBackup, parseBackup} from '../src/features/sharing/backup';
import {decodeSnapshot, encodeSnapshot} from '../src/features/sharing/snapshot';

const palette = {id: 'custom-test', name: '내 색상', core: '#abcdef', title: '#112233', completed: '#ffaabb'};

describe('custom palettes', () => {
  it('preserves palettes across local migration, backup and immutable shared snapshots', () => {
    const year = {...toggleGoal(setCell(createYear(), 0, 0, 'Keep my goal'), 0, 0), customPalette: palette};
    const store = migrateStorage({locale: 'ko', theme: 'dark', customPalettes: [palette], years: {2027: year}});
    expect(migrateStorage(JSON.parse(JSON.stringify(store)))).toEqual(store);
    expect(parseBackup(JSON.stringify(store))).toEqual(store);
    expect(mergeBackup(migrateStorage({}), store).customPalettes).toEqual([palette]);
    const shared = decodeSnapshot('#share=' + encodeSnapshot(2027, year));
    expect(shared?.data.customPalette).toEqual(palette);
    expect(shared?.data.sectors[0].items[0].done).toBe(true);
    expect(shared).not.toHaveProperty('customPalettes');
    const edited = saveCustomPalette(store, 2027, {...palette, core: '#000000'});
    expect(edited.years[2027].customPalette?.core).toBe('#000000');
    expect(shared?.data.customPalette?.core).toBe('#abcdef');
  });

  it('updates years using an edited palette and removes it without deleting goals', () => {
    const year = {...setCell(createYear(), 0, 0, 'Preserve me'), palette: 'blue' as const, customPalette: palette};
    const store = migrateStorage({customPalettes: [palette], years: {2026: year, 2027: year, 2028: createYear()}});
    const edited = saveCustomPalette(store, 2027, {...palette, name: 'Edited', title: '#000000'});
    expect(edited.years[2026].customPalette?.title).toBe('#000000');
    expect(edited.years[2027].customPalette?.name).toBe('Edited');
    expect(edited.years[2028]).toEqual(store.years[2028]);
    const removed = deleteCustomPalette(edited, palette.id);
    expect(removed.customPalettes).toEqual([]);
    expect(removed.years[2027].customPalette).toBeUndefined();
    expect(removed.years[2027].palette).toBe('blue');
    expect(removed.years[2027].sectors[0].items[0].text).toBe('Preserve me');
    expect(removed.years[2026].customPalette).toBeUndefined();
  });

  it('keeps existing snapshots and backups compatible', () => {
    const store = migrateStorage({years: {2027: createYear()}});
    expect(parseBackup(JSON.stringify(store))).toEqual(store);
    expect(decodeSnapshot('#share=' + encodeSnapshot(2027, createYear()))?.data.palette).toBe('mono');
  });

  it('validates colors, library size and duplicate identifiers', () => {
    expect(() => migrateStorage({customPalettes: [{...palette, core: 'red'}]})).toThrow();
    expect(() => migrateStorage({customPalettes: [palette, palette]})).toThrow();
    const many = Array.from({length: 100}, (_, i) => ({...palette, id: String(i)}));
    const store = migrateStorage({customPalettes: many});
    expect(() => saveCustomPalette(store, 2027, palette)).toThrow();
    expect(saveCustomPalette(store, 2027, {...palette, id: '0'}).customPalettes).toHaveLength(100);
    expect(() => migrateStorage({customPalettes: [...many, palette]})).toThrow();
  });

  it('selects contrasting text and resolves a custom palette before a built-in palette', () => {
    expect(textColor('#ffffff')).toBe('#111111');
    expect(textColor('#000000')).toBe('#ffffff');
    expect(resolvePalette({...createYear(), customPalette: palette})).toEqual(palette);
    expect(resolvePalette(createYear()).core).toBe('#3b3b39');
  });
});
