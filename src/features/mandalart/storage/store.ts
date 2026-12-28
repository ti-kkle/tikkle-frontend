import type {StoredState, YearData} from '../model/types';
import {createYear} from '../model/mandalart';

export interface StorageSnapshot {
  store: StoredState | null;
  blocked: boolean;
  error: 'read' | 'write' | null;
}

export interface StoragePort {
  read: () => {store: StoredState; raw: string | null};
  getRaw: () => string | null;
  write: (store: StoredState) => string;
  saveRestorePoint: (store: StoredState) => void;
  empty: () => StoredState;
  subscribe: (onChange: () => void) => () => void;
}

// A cached external snapshot gives React one source of truth. Browser access
// happens in subscriptions/events, never while rendering or on the server.
export function createMandalartStore(port: StoragePort) {
  const initial: StorageSnapshot = {store: null, blocked: false, error: null};
  let snapshot = initial;
  let persistedRaw: string | null | undefined;
  let disconnect: (() => void) | undefined;
  const listeners = new Set<() => void>();

  function publish(next: StorageSnapshot) {
    snapshot = next;
    listeners.forEach(listener => listener());
  }

  function refresh() {
    try {
      const next = port.read();
      persistedRaw = next.raw;
      publish({store: next.store, blocked: false, error: null});
    } catch {
      publish({store: snapshot.store || port.empty(), blocked: true, error: 'read'});
    }
  }

  function update(change: (current: StoredState) => StoredState) {
    // Storage events are asynchronous. Check for remote writes/deletions again
    // immediately before editing so stale tabs cannot restore removed years.
    try {
      if (persistedRaw !== port.getRaw()) refresh();
    } catch {
      publish({...snapshot, blocked: true, error: 'read'});
    }
    if (!snapshot.store || snapshot.blocked) return;
    const store = change(snapshot.store);
    try {
      persistedRaw = port.write(store);
      publish({store, blocked: false, error: null});
    } catch {
      // Keep unsaved edits available for a JSON backup and a subsequent retry.
      publish({store, blocked: false, error: 'write'});
    }
  }

  function restore(change: (current: StoredState) => StoredState): boolean {
    try {
      if (persistedRaw !== port.getRaw()) refresh();
      if (!snapshot.store || snapshot.blocked) return false;
      const store = change(snapshot.store);
      port.saveRestorePoint(snapshot.store);
      persistedRaw = port.write(store);
      publish({store, blocked: false, error: null});
      return true;
    } catch {
      // A failed restore must leave both the visible data and primary storage intact.
      publish({...snapshot, error: 'write'});
      return false;
    }
  }

  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => initial,
    subscribe(listener: () => void) {
      listeners.add(listener);
      if (listeners.size === 1) {
        disconnect = port.subscribe(refresh);
        refresh();
      }
      return () => {
        listeners.delete(listener);
        if (!listeners.size) {disconnect?.(); disconnect = undefined;}
      };
    },
    update,
    restore,
    updateYear: (year: number, change: (current: YearData) => YearData) => update(current => ({
      ...current, years: {...current.years, [year]: change(current.years[year] || createYear())}
    }))
  };
}
