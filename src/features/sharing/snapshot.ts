import {z} from 'zod';
import {normalizeYear} from '../mandalart/storage/migrate';
import {yearSchema, customPaletteSchema} from '../mandalart/model/schemas';
import {createYear} from '../mandalart/model/mandalart';
import type {Snapshot,YearData} from '../mandalart/model/types';
const snapshotSchema = z.object({year:z.number().int().min(1).max(9999),data:yearSchema});
const itemTuple = z.tuple([z.number().int().min(0).max(8), z.string().max(160), z.boolean(), z.string().nullable().optional()]);
const compactSchema = z.tuple([
  z.number().int().min(1).max(9999), z.string().max(160),
  z.enum(['mono', 'sage', 'blue', 'rose']), z.enum(['private', 'unlisted', 'public']),
  z.array(z.tuple([z.number().int().min(0).max(8), z.string().max(160), z.array(itemTuple).max(9)])).max(8), customPaletteSchema.optional()
]);
export function encodeSnapshot(year:number,data:YearData):string{
  const sectors = Object.entries(data.sectors).flatMap(([group, sector]) => {
    const items = sector.items.flatMap((item, index) => index !== 4 && (item.text || item.done || item.completedAt)
      ? [[index, item.text, item.done, ...(item.completedAt === undefined ? [] : [item.completedAt])]] : []);
    return sector.title || items.length ? [[Number(group), sector.title, items]] : [];
  });
  const bytes = new TextEncoder().encode(JSON.stringify([year, data.title, data.palette, data.visibility, sectors, ...(data.customPalette ? [data.customPalette] : [])]));
  return '2.' + btoa(Array.from(bytes,c=>String.fromCharCode(c)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '');
}
export function decodeSnapshot(hash:string):Snapshot|null{
  if(!hash.startsWith('#share='))return null;
  if(hash.length>200_000)throw new Error('Invalid snapshot');
  if (hash.startsWith('#share=2.')) {
    const encoded = hash.slice(9).replaceAll('-', '+').replaceAll('_', '/');
    const raw = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(encoded), c => c.charCodeAt(0))));
    const [year, title, palette, visibility, sectors, customPalette] = compactSchema.parse(raw);
    const data = {...createYear(), title, palette, visibility, ...(customPalette ? {customPalette} : {})};
    const seen = new Set<number>();
    for (const [group, name, items] of sectors) {
      if (group === 4 || seen.has(group)) throw new Error('Invalid sector');
      seen.add(group);
      const sector = data.sectors[String(group)]; sector.title = name;
      const cells = new Set<number>();
      for (const [index, text, done, completedAt] of items) {
        if (index === 4 || cells.has(index)) throw new Error('Invalid cell');
        cells.add(index); sector.items[index] = {text, done, ...(completedAt === undefined ? {} : {completedAt})};
      }
    }
    return {year, data: normalizeYear(data)};
  }
  const raw=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(hash.slice(7)),c=>c.charCodeAt(0))));
  const current=snapshotSchema.safeParse(raw);if(current.success)return {...current.data,data:normalizeYear(current.data.data)};
  const legacy=z.object({year:z.number().int().min(1).max(9999),data:z.object({cells:z.array(z.array(z.object({text:z.string().max(160),done:z.boolean().optional()}).passthrough()).length(9)).length(9),title:z.string().max(160).optional()}).passthrough()}).parse(raw);
  return {year:legacy.year,data:normalizeYear(legacy.data)};
}
