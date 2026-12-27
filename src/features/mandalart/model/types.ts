export const sectorPositions = [0, 1, 2, 3, 5, 6, 7, 8] as const;
export type PaletteId = 'mono' | 'sage' | 'blue' | 'rose';
export type Locale = 'ko' | 'en';
export type Theme = 'light' | 'dark' | 'system';
export type Visibility = 'private' | 'unlisted' | 'public';
export interface Goal {text: string; done: boolean; completedAt?: string | null}
export interface Sector {title: string; items: Goal[]}
export interface YearData {
  title: string; palette: PaletteId; visibility: Visibility;
  sectors: Record<string, Sector>;
}
export interface StoredState {version: 2; years: Record<string, YearData>; locale: Locale; theme: Theme}
export interface Snapshot {year: number; data: YearData}
export interface CellPosition {group: number; index: number}
export type EditorTarget = CellPosition | 'annual';
