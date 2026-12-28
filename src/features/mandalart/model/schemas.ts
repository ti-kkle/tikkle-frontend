import {z} from 'zod';
import {sectorPositions} from './types';

const goalSchema = z.object({
  text: z.string().max(160),
  done: z.boolean(),
  completedAt: z.string().nullable().optional()
});

const hexColor = z.string().regex(/^#[0-9a-f]{6}$/i);
export const customPaletteSchema = z.object({
  id: z.string().min(1).max(100), name: z.string().trim().min(1).max(30),
  core: hexColor, title: hexColor, completed: hexColor
});
export const customPaletteListSchema = z.array(customPaletteSchema).max(100)
  .refine(items => new Set(items.map(item => item.id)).size === items.length, 'Duplicate palette');

export const yearSchema = z.object({
  title: z.string().max(160),
  palette: z.enum(['mono', 'sage', 'blue', 'rose']),
  customPalette: customPaletteSchema.optional(),
  visibility: z.enum(['private', 'unlisted', 'public']),
  sectors: z.record(z.string(), z.object({
    title: z.string().max(160),
    items: z.array(goalSchema).length(9)
  }))
}).refine(year => sectorPositions.every(position => Object.hasOwn(year.sectors, String(position))), 'Missing sector');
