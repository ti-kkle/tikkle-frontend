import {migrateStorage} from '../src/features/mandalart/storage/migrate';
import {describe, expect, it, vi} from 'vitest';
import {createMandalartStore, type StoragePort} from '../src/features/mandalart/storage/store';
import {createYear, setCell} from '../src/features/mandalart/model/mandalart';

function fixture() {
  let raw: string | null = JSON.stringify(migrateStorage({years: {2027: {...createYear(), title: 'Original'}}}));
  let onChange = () => {};
  const port: StoragePort = {
    getRaw: () => raw,
    read: () => ({store: migrateStorage(raw ? JSON.parse(raw) : {}), raw}),
    write: vi.fn(value => {raw = JSON.stringify(value); return raw;}),
    saveRestorePoint: vi.fn(),
    empty: () => migrateStorage({}),
    subscribe: changed => {onChange = changed; return () => {onChange = () => {};};}
  };
  const store = createMandalartStore(port);
  const unsubscribe = store.subscribe(vi.fn());
  return {store, port, unsubscribe, remote(value: string | null, dispatch = true) {raw = value; if (dispatch) onChange();}};
}

describe('external storage synchronization', () => {
  it('saves a restore point before committing a backup restore', () => {
    const {store, port} = fixture();
    const result = store.restore(current => ({...current, years: {2027: {...createYear(), title: 'Restored'}}}));
    expect(result).toBe(true);
    expect(port.saveRestorePoint).toHaveBeenCalledWith(expect.objectContaining({years: expect.objectContaining({2027: expect.objectContaining({title: 'Original'})})}));
    expect(store.getSnapshot().store?.years[2027].title).toBe('Restored');
  });

  it('keeps current data intact when the restore point or primary write fails', () => {
    for (const failure of ['saveRestorePoint', 'write'] as const) {
      const {store, port} = fixture();
      port[failure] = () => {throw new Error('quota');};
      expect(store.restore(current => ({...current, years: {2027: {...createYear(), title: 'Must not apply'}}}))).toBe(false);
      expect(store.getSnapshot().store?.years[2027].title).toBe('Original');
      expect(port.read().store.years[2027].title).toBe('Original');
    }
  });

  it('keeps the server snapshot empty and the client snapshot stable between changes', () => {
    const {store} = fixture();
    expect(store.getServerSnapshot().store).toBeNull();
    expect(store.getSnapshot()).toBe(store.getSnapshot());
    expect(store.getSnapshot().store?.years[2027].title).toBe('Original');
  });

  it('clears deleted years and does not resurrect them on the next edit', () => {
    const {store, remote} = fixture();
    remote(null);
    expect(store.getSnapshot().store?.years).toEqual({});
    store.updateYear(2028, year => ({...year, title: 'New year'}));
    expect(Object.keys(store.getSnapshot().store!.years)).toEqual(['2028']);
  });

  it('detects remote deletion even before the storage event is delivered', () => {
    const {store, remote} = fixture();
    remote(null, false);
    store.updateYear(2028, year => ({...year, title: 'After deletion'}));
    expect(store.getSnapshot().store?.years[2027]).toBeUndefined();
  });

  it('applies local edits on the latest remote state instead of a stale copy', () => {
    const {store, remote} = fixture();
    remote(JSON.stringify(migrateStorage({years: {2026: {...createYear(), title: 'Remote'}}})), false);
    store.updateYear(2027, year => setCell(year, 0, 0, 'Local action'));
    expect(store.getSnapshot().store?.years[2026].title).toBe('Remote');
    expect(store.getSnapshot().store?.years[2027].title).toBe('');
  });

  it('blocks writes after invalid remote data and recovers after a valid change', () => {
    const {store, remote, port} = fixture();
    remote('{bad');
    store.updateYear(2027, year => ({...year, title: 'Must not overwrite'}));
    expect(port.write).not.toHaveBeenCalled();
    expect(store.getSnapshot().blocked).toBe(true);
    remote(null);
    expect(store.getSnapshot().blocked).toBe(false);
  });

  it('retains unsaved edits across write failures and clears the error after a successful retry', () => {
    const {store, port} = fixture();
    const write = port.write;
    port.write = () => {throw new Error('quota');};
    store.updateYear(2027, year => ({...year, title: 'Unsaved'}));
    expect(store.getSnapshot().error).toBe('write');
    expect(store.getSnapshot().store?.years[2027].title).toBe('Unsaved');
    port.write = write;
    store.updateYear(2027, year => setCell(year, 0, 0, 'Retry'));
    expect(store.getSnapshot().store?.years[2027].title).toBe('Unsaved');
    expect(store.getSnapshot().error).toBeNull();
  });
});
