import {z} from 'zod';
import {yearSchema, customPaletteListSchema} from '../model/schemas';
import {createYear} from '../model/mandalart';
import {sectorPositions, type YearData, type StoredState, type Locale, type Theme} from '../model/types';

const legacyYearSchema = z.object({
  title: z.string().max(160).optional(),
  public: z.boolean().optional(),
  palette: z.enum(['mono', 'sage', 'blue', 'rose']).optional(),
  cells: z.array(z.array(z.object({
    text: z.string().max(160), done: z.boolean().optional()
  }).passthrough()).length(9)).length(9)
}).passthrough();

export function normalizeYear(value: unknown): YearData {
  const parsed = yearSchema.safeParse(value);
  if (parsed.success) {
    const data = parsed.data;
    for (const position of sectorPositions) {
      for (const [index, item] of data.sectors[String(position)].items.entries()) {
        if (index === 4 || !item.text.trim()) {item.done = false; item.completedAt = null;}
      }
    }
    return data;
  }
  const legacy = legacyYearSchema.safeParse(value);
  if (!legacy.success) return createYear();
  const old = legacy.data, next = createYear();
  next.title = old.title || '';
  next.palette = old.palette || 'mono';
  next.visibility = old.public ? 'unlisted' : 'private';
  for (const position of sectorPositions) {
    const sector = next.sectors[String(position)];
    sector.title = old.cells[position][4].text || old.cells[4][position].text;
    sector.items = old.cells[position].map((cell, index) => ({
      text: index === 4 ? '' : cell.text,
      done: index !== 4 && Boolean(cell.text.trim()) && Boolean(cell.done)
    }));
  }
  return next;
}

export function resolveLocale(saved: unknown, preferred: readonly string[] = []): Locale {
  if (saved === 'ko' || saved === 'en') return saved;
  for (const tag of preferred) {
    const language = tag.toLowerCase().split('-')[0];
    if (language === 'ko' || language === 'en') return language;
  }
  return 'en';
}

export function migrateStorage(raw: unknown, languages: readonly string[] = []): StoredState {
  const value = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const theme: Theme = ['light', 'dark', 'system'].includes(String(value.theme)) ? value.theme as Theme : 'light';
  const years: Record<string, YearData> = {};
  if (value.years && typeof value.years === 'object') {
    for (const [key, year] of Object.entries(value.years)) {
      if (!/^[1-9]\d{0,3}$/.test(key)) throw new Error('Invalid stored year');
      if (!yearSchema.safeParse(year).success && !legacyYearSchema.safeParse(year).success) throw new Error('Invalid stored goals');
      years[key] = normalizeYear(year);
    }
  }
  return {version: 2, ...(value.customPalettes === undefined ? {} : {customPalettes: customPaletteListSchema.parse(value.customPalettes)}), years, locale: resolveLocale(value.locale ?? value.lang, languages), theme};
}
