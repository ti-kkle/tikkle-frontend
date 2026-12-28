import {z} from 'zod';
import {migrateStorage} from '../mandalart/storage/migrate';
import {yearSchema, customPaletteListSchema} from '../mandalart/model/schemas';
import type {StoredState} from '../mandalart/model/types';

const backupSchema = z.object({
  version: z.literal(2),
  customPalettes: customPaletteListSchema.optional(),
  years: z.record(z.string().regex(/^[1-9]\d{0,3}$/), yearSchema),
  locale: z.enum(['ko', 'en']), theme: z.enum(['light', 'dark', 'system'])
});

export function parseBackup(text: string): StoredState {
  if (text.length > 5_000_000) throw new Error('Backup too large');
  return migrateStorage(backupSchema.parse(JSON.parse(text)));
}

// Restore the years present in the backup; keep unrelated years and preferences.
export function mergeBackup(current: StoredState, incoming: StoredState): StoredState {
  const customPalettes = [...new Map([...(current.customPalettes || []), ...(incoming.customPalettes || [])].map(item => [item.id, item])).values()];
  if (customPalettes.length > 100) throw new Error('Too many palettes');
  return {...current, ...(current.customPalettes || incoming.customPalettes ? {customPalettes} : {}), years: {...current.years, ...incoming.years}};
}

export function downloadBackup(store: StoredState): void {
  const blob = new Blob([JSON.stringify(store, null, 2)], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `mandalart-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
