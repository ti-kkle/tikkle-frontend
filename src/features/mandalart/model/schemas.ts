import {z} from 'zod';
import {sectorPositions} from './types';

const goalSchema = z.object({
  text: z.string().max(160),
  done: z.boolean(),
  completedAt: z.string().nullable().optional()
});

export const yearSchema = z.object({
  title: z.string().max(160),
  palette: z.enum(['mono', 'sage', 'blue', 'rose']),
  visibility: z.enum(['private', 'unlisted', 'public']),
  sectors: z.record(z.string(), z.object({
    title: z.string().max(160),
    items: z.array(goalSchema).length(9)
  }))
}).refine(year => sectorPositions.every(position => Object.hasOwn(year.sectors, String(position))), 'Missing sector');
