import type {PaletteId} from '@/features/mandalart/model/types';
export const palettes = {
  mono: {core:'#3b3b39', title:'#d8d8d8', completed:'#e9e9e7'},
  sage: {core:'#344b3d', title:'#c4d1c2', completed:'#e4ece0'},
  blue: {core:'#344b66', title:'#c5d3e2', completed:'#e5edf6'},
  rose: {core:'#69424b', title:'#dfc6cc', completed:'#f3e5e8'}
} satisfies Record<PaletteId, {core:string; title:string; completed:string}>;
