import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {BACKUP_KEY, readLocal, STORAGE_KEY, writeLocal} from '../src/features/mandalart/storage/local';

describe('safe local persistence', () => {
  let values: Map<string, string>;
  beforeEach(() => {
    values = new Map();
    vi.stubGlobal('navigator', {languages: ['ko-KR']});
    vi.stubGlobal('localStorage', {getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value)});
  });
  afterEach(() => vi.unstubAllGlobals());
  it('backs up legacy data before allowing v2 writes and retains the first backup', () => {
    const raw = JSON.stringify({lang: 'ko', years: {}}); values.set(STORAGE_KEY, raw);
    const state = readLocal(); expect(values.get(BACKUP_KEY)).toBe(raw);
    expect(values.get(STORAGE_KEY)).toBe(raw);
    writeLocal(state); readLocal(); expect(values.get(BACKUP_KEY)).toBe(raw);
  });
  it('does not overwrite malformed data', () => {
    values.set(STORAGE_KEY, '{bad'); expect(() => readLocal()).toThrow();
    expect(values.get(STORAGE_KEY)).toBe('{bad');
  });
  it('rejects damaged year data and unknown future versions instead of replacing them with empty goals', () => {
    for (const raw of ['null', '{"version":3,"years":{}}', '{"version":2,"years":[]}', '{"version":2,"years":{"2027":{"title":"keep me"}}}']) {
      values.set(STORAGE_KEY, raw); expect(() => readLocal()).toThrow();
      expect(values.get(STORAGE_KEY)).toBe(raw);
    }
  });
  it('stops migration if the backup cannot be saved', () => {
    const raw = '{"lang":"ko"}'; values.set(STORAGE_KEY, raw);
    vi.stubGlobal('localStorage', {getItem: (key: string) => values.get(key) ?? null, setItem: () => {throw new Error('quota');}});
    expect(() => readLocal()).toThrow('quota'); expect(values.get(STORAGE_KEY)).toBe(raw);
  });
});
