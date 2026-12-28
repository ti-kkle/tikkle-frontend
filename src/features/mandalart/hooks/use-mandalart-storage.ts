'use client';

import {useSyncExternalStore} from 'react';
import {readLocalSnapshot, writeLocal, saveRestorePoint, STORAGE_KEY} from '../storage/local';
import {createMandalartStore} from '../storage/store';
import {migrateStorage} from '../storage/migrate';

const storage = createMandalartStore({
  read: readLocalSnapshot,
  getRaw: () => localStorage.getItem(STORAGE_KEY),
  write: writeLocal,
  saveRestorePoint,
  empty: () => migrateStorage({}, navigator.languages),
  subscribe(onChange) {
    function changed(event: StorageEvent) {
      if (event.storageArea === localStorage && (event.key === STORAGE_KEY || event.key === null)) onChange();
    }
    window.addEventListener('storage', changed);
    return () => window.removeEventListener('storage', changed);
  }
});

export function useMandalartStorage() {
  const snapshot = useSyncExternalStore(storage.subscribe, storage.getSnapshot, storage.getServerSnapshot);
  return {...snapshot, update: storage.update, updateYear: storage.updateYear, restore: storage.restore};
}
