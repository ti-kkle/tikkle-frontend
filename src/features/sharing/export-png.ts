import {getCell} from '../mandalart/model/mandalart';
import {resolvePalette, textColor} from '../mandalart/model/custom-palettes';
import type {YearData} from '../mandalart/model/types';

// Measure the same full-board CSS even when the user is currently in sector view.
function measureBoard() {
  const width = document.querySelector('.board')?.getBoundingClientRect().width || 360;
  const host = document.createElement('div');
  host.className = 'main full';
  Object.assign(host.style, {position: 'fixed', left: '0', top: '0', visibility: 'hidden',
    pointerEvents: 'none', display: 'block', width: `${width}px`, height: `${width}px`, padding: '0'});
  host.setAttribute('aria-hidden', 'true');
  const board = document.createElement('div'); board.className = 'board';
  Object.assign(board.style, {width: `${width}px`, height: `${width}px`, margin: '0'});
  for (let g = 0; g < 9; g++) {
    const group = document.createElement('div'); group.className = 'group';
    for (let i = 0; i < 9; i++) {
      const cell = document.createElement('button'); cell.className = 'cell';
      group.append(cell);
    }
    board.append(group);
  }
  host.append(board); document.body.append(host);
  try {
    const rect = board.getBoundingClientRect(), scale = 1600 / rect.width;
    return {radius: parseFloat(getComputedStyle(board).borderRadius) * scale,
      cells: Array.from(board.querySelectorAll<HTMLElement>('.cell'), cell => {
        const r = cell.getBoundingClientRect(), style = getComputedStyle(cell);
        return {x: (r.x - rect.x) * scale, y: (r.y - rect.y) * scale,
          width: r.width * scale, height: r.height * scale,
          radius: parseFloat(style.borderRadius) * scale};
      })};
  } finally {host.remove();}
}

export async function exportPNG(year: number, data: YearData, fallbackTitle: string): Promise<void> {
  const geometry = measureBoard();
  const canvas = document.createElement('canvas'); canvas.width = 1800; canvas.height = 2100;
  const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Canvas unavailable');
  const palette = resolvePalette(data);
  const tokens = getComputedStyle(document.documentElement);
  const color = (role: string) => tokens.getPropertyValue(`--export-${role}`).trim();
  const font = (role: string) => parseFloat(tokens.getPropertyValue(`--font-export-${role}`));
  const family = tokens.getPropertyValue('--font-family-sans').trim();
  ctx.fillStyle = color('background'); ctx.fillRect(0, 0, 1800, 2100);
  ctx.fillStyle = color('title'); ctx.font = `bold ${font('year')}px ${family}`; ctx.fillText(String(year), 100, 150);
  ctx.font = `${font('subtitle')}px ${family}`; ctx.fillStyle = color('muted'); ctx.fillText(data.title || fallbackTitle, 100, 215, 1600);
  ctx.fillStyle = color('board'); ctx.beginPath(); ctx.roundRect(100, 310, 1600, 1600, geometry.radius); ctx.fill();
  for (let g = 0; g < 9; g++) for (let i = 0; i < 9; i++) {
    const c = getCell(data, g, i), core = g === 4 && i === 4;
    const r = geometry.cells[g * 9 + i], x = 100 + r.x, y = 310 + r.y;
    ctx.fillStyle = c.done ? palette.completed : core ? palette.core : (i === 4 || g === 4) ? palette.title : color('cell');
    ctx.beginPath(); ctx.roundRect(x, y, r.width, r.height, r.radius); ctx.fill();
    const text = core ? String(year) : c.text;
    function wrap(size: number) {
      ctx!.font = `${i === 4 ? 'bold ' : ''}${size}px ${family}`;
      const lines: string[] = []; let line = '';
      for (const ch of text) {
        if (ch === '\n') {lines.push(line); line = '';}
        else if (line && ctx!.measureText(line + ch).width > r.width - 18) {lines.push(line); line = ch;}
        else line += ch;
      }
      lines.push(line); return lines;
    }
    let fontSize = font('cell'), lines = wrap(fontSize);
    while ((lines.length * fontSize * 1.3 > r.height - 18 || lines.some(line => ctx.measureText(line).width > r.width - 18)) && fontSize > 1) {
      fontSize -= 0.5; lines = wrap(fontSize);
    }
    ctx.fillStyle = data.customPalette && (c.done || core || i === 4 || g === 4)
      ? textColor(c.done ? palette.completed : core ? palette.core : palette.title)
      : core ? color('cell') : color('text'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((line, j) => ctx.fillText(line, x + r.width / 2, y + r.height / 2 + (j - (lines.length - 1) / 2) * fontSize * 1.3));
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = `${font('footer')}px ${family}`; ctx.fillStyle = color('footer');
  ctx.fillText(`© ${new Date().getFullYear()} tikkle`, 100, 2010);
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('Export failed')), 'image/png'));
  const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = `mandalart-${year}.png`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
