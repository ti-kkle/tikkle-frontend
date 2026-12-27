import {z} from 'zod';
import {normalizeYear} from '../mandalart/storage/migrate';
import {yearSchema} from '../mandalart/model/schemas';
import type {Snapshot,YearData} from '../mandalart/model/types';
const snapshotSchema = z.object({year:z.number().int().min(1).max(9999),data:yearSchema});
export function encodeSnapshot(year:number,data:YearData):string{
  const bytes=new TextEncoder().encode(JSON.stringify({year,data}));
  return btoa(Array.from(bytes,c=>String.fromCharCode(c)).join(''));
}
export function decodeSnapshot(hash:string):Snapshot|null{
  if(!hash.startsWith('#share='))return null;
  if(hash.length>200_000)throw new Error('Invalid snapshot');
  const raw=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(hash.slice(7)),c=>c.charCodeAt(0))));
  const current=snapshotSchema.safeParse(raw);if(current.success)return {...current.data,data:normalizeYear(current.data.data)};
  const legacy=z.object({year:z.number().int().min(1).max(9999),data:z.object({cells:z.array(z.array(z.object({text:z.string().max(160),done:z.boolean().optional()}).passthrough()).length(9)).length(9),title:z.string().max(160).optional()}).passthrough()}).parse(raw);
  return {year:legacy.year,data:normalizeYear(legacy.data)};
}
