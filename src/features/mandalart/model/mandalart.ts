import {sectorPositions, type YearData, type Goal, type CellPosition} from './types';

export function createYear(): YearData {
  return {
    title: '', palette: 'mono', visibility: 'private',
    sectors: Object.fromEntries(sectorPositions.map(position => [String(position), {
      title: '', items: Array.from({length: 9}, () => ({text: '', done: false}))
    }]))
  };
}

export function getCell(data: YearData, group: number, index: number): Goal {
  if (group === 4) return {text: index === 4 ? '' : data.sectors[String(index)]?.title || '', done: false};
  const sector = data.sectors[String(group)];
  return index === 4 ? {text: sector?.title || '', done: false} : sector?.items[index] || {text: '', done: false};
}

export const canComplete = (group: number, index: number, text: string) =>
  group !== 4 && index !== 4 && Boolean(text.trim());

export function setCell(data: YearData, group: number, index: number, text: string): YearData {
  if (group === 4 && index === 4) return data;
  const next = structuredClone(data);
  const position = group === 4 ? index : group;
  const sector = next.sectors[String(position)];
  if (!sector) return data;
  if (group === 4 || index === 4) sector.title = text.slice(0, 160);
  else {
    const item = sector.items[index];
    item.text = text.slice(0, 160);
    if (!item.text.trim()) {item.done = false; item.completedAt = null;}
  }
  return next;
}

export function toggleGoal(data: YearData, group: number, index: number): YearData {
  const item = getCell(data, group, index);
  if (!canComplete(group, index, item.text)) return data;
  const next = structuredClone(data);
  const goal = next.sectors[String(group)].items[index];
  goal.done = !goal.done;
  goal.completedAt = goal.done ? new Date().toISOString() : null;
  return next;
}

export function adjacentCell(position: CellPosition, direction: -1 | 1): CellPosition | null {
  const current = sectorPositions.indexOf(position.index as typeof sectorPositions[number]);
  const index = sectorPositions[current + direction];
  return current < 0 || index === undefined ? null : {group: position.group, index};
}
