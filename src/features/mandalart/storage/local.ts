import {migrateStorage} from './migrate';
import type {StoredState} from '../model/types';

export const STORAGE_KEY = 'mandalart-v1';
export const BACKUP_KEY = 'mandalart-v1-before-typescript';
export const RESTORE_POINT_KEY = 'mandalart-v2-before-import';

export function saveRestorePoint(value: StoredState): void {
  localStorage.setItem(RESTORE_POINT_KEY, JSON.stringify(value));
}

export function readLocalSnapshot(): {store: StoredState; raw: string | null} {
  const raw = localStorage.getItem(STORAGE_KEY);
  const value: unknown = raw ? JSON.parse(raw) : {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid stored state');
  const state = value as {version?: unknown; years?: unknown};
  if (state.version !== undefined && state.version !== 2) throw new Error('Unsupported stored version');
  if (state.years !== undefined && (!state.years || typeof state.years !== 'object' || Array.isArray(state.years))) throw new Error('Invalid stored years');
  // Do not permit a first v2 write unless the original legacy data is backed up.
  if (raw && state.version !== 2 && !localStorage.getItem(BACKUP_KEY)) localStorage.setItem(BACKUP_KEY, raw);
  return {store: migrateStorage(value, navigator.languages), raw};
}

export function readLocal(): StoredState {return readLocalSnapshot().store;}

export function writeLocal(value: StoredState): string {
  const raw = JSON.stringify(value);
  localStorage.setItem(STORAGE_KEY, raw);
  return raw;
}
