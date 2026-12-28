import {palettes} from '@/styles/tokens/palettes';
import {customPaletteSchema} from './schemas';
import {createYear} from './mandalart';
import type {CustomPalette, PaletteColors, StoredState, YearData} from './types';

export const MAX_CUSTOM_PALETTES = 100;
export const resolvePalette = (data: YearData): PaletteColors => data.customPalette ?? palettes[data.palette];

/** Choose the more legible neutral text color for any validated six-digit color. */
export function textColor(hex: string): string {
  const channels = [1, 3, 5].map(index => {
    const channel = parseInt(hex.slice(index, index + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  const darkLuminance = ((17 / 255 + 0.055) / 1.055) ** 2.4;
  return (luminance + 0.05) / (darkLuminance + 0.05) >= 1.05 / (luminance + 0.05) ? '#111111' : '#ffffff';
}

export function saveCustomPalette(store: StoredState, year: number, value: CustomPalette): StoredState {
  const palette = customPaletteSchema.parse(value);
  const saved = store.customPalettes || [];
  if (!saved.some(item => item.id === palette.id) && saved.length >= MAX_CUSTOM_PALETTES) throw new Error('Palette limit');
  const years = Object.fromEntries(Object.entries(store.years).map(([key, data]) =>
    [key, data.customPalette?.id === palette.id ? {...data, customPalette: palette} : data]));
  years[year] = {...(years[year] || createYear()), customPalette: palette};
  return {...store, customPalettes: [...saved.filter(item => item.id !== palette.id), palette], years};
}

export function deleteCustomPalette(store: StoredState, id: string): StoredState {
  return {...store, customPalettes: (store.customPalettes || []).filter(item => item.id !== id),
    years: Object.fromEntries(Object.entries(store.years).map(([key, data]) => {
      if (data.customPalette?.id !== id) return [key, data];
      const next = {...data}; delete next.customPalette;
      return [key, next];
    }))};
}
